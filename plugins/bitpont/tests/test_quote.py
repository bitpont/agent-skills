"""Exercise the registered tool without a network or an installed Hermes."""

import io
import json
import unittest
from email.message import Message
from http.client import HTTPResponse
from time import time_ns
from unittest.mock import Mock, patch

import __init__ as plugin

SOL = "So11111111111111111111111111111111111111112"
USDC = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v"
ARGS = {"sell": "SOL", "amount": "1"}


def sample(reverse=False):
    """Synthetic amounts in the shape of the public quote response."""
    return {
        "requestId": "redacted-id",
        "state": "available",
        "data": {
            "inputMint": USDC if reverse else SOL,
            "outputMint": SOL if reverse else USDC,
            "amount": "10000000" if reverse else "1000000000",
            "slippageBps": 50,
            "submitted": False,
            "outAmount": "200000001" if reverse else "50000000",
            "minOut": "199000001" if reverse else "49750000",
            "fee": {
                "bps": 40,
                "feeBps": 40,
                "amount": "40000" if reverse else "200803",
                "amountSource": "input-estimate" if reverse else "provider",
                "mint": USDC,
                "side": "input" if reverse else "output",
                "recipient": "Dy1rNjNSqYNtdCj2YqKFLp4uytBXEUW712PGatynn74H",
                "account": "3jxYbKdyyVvnucTBMnUEXGiK6BCJvFHuDUcJx9qUCptA",
                "collectionAccountState": "ready",
            },
            "feeReady": True,
        },
    }


class Reply:
    def __init__(self, value=None, status=200, mime="application/json; charset=utf-8"):
        self.body = value if isinstance(value, bytes) else json.dumps(value).encode()
        self.status = status
        self.headers = Message()
        self.headers["Content-Type"] = mime

    def __enter__(self):
        return self

    def __exit__(self, *_):
        pass

    def read(self, size):
        return self.body[:size]


class QuoteTest(unittest.TestCase):
    def setUp(self):
        mocked = patch.object(plugin.http.client, "HTTPSConnection", autospec=True)
        self.client = mocked.start()
        self.addCleanup(mocked.stop)
        self.conn = self.client.return_value
        self.ctx = Mock(spec=["register_tool"])
        plugin.register(self.ctx)
        self.registration = self.ctx.register_tool.call_args.kwargs
        self.handler = self.registration["handler"]

    def invoke(self, reply, args=ARGS):
        self.conn.getresponse.return_value = reply
        return json.loads(self.handler(args, task_id="hidden", conversation_id="hidden"))

    def test_registration_matches_manifest(self):
        self.client.assert_not_called()
        self.ctx.register_tool.assert_called_once()
        schema = self.registration["schema"]
        self.assertEqual(self.registration["name"], "bitpont_solana_quote")
        self.assertEqual(schema["name"], self.registration["name"])
        self.assertEqual(self.registration["toolset"], "bitpont")
        self.assertFalse(schema["parameters"]["additionalProperties"])
        self.assertEqual(set(schema["parameters"]["required"]), {"sell", "amount"})
        with open("plugin.yaml", encoding="utf-8") as manifest:
            self.assertIn("provides_tools:\n  - bitpont_solana_quote\n", manifest.read())

    def test_single_fixed_post(self):
        result = self.invoke(Reply(sample()))
        self.assertEqual(result["status"], "estimate")
        self.client.assert_called_once_with("www.bitpont.com", timeout=12)
        self.conn.request.assert_called_once()
        args, kwargs = self.conn.request.call_args
        self.assertEqual(args, ("POST", "/api/v1/agent/swap/solana/quote"))
        self.assertEqual(set(kwargs["headers"]), {"Content-Type", "User-Agent", "Accept"})
        self.assertEqual(json.loads(kwargs["body"]), {
            "inputMint": SOL, "outputMint": USDC, "amount": "1000000000", "slippageBps": 50,
        })
        self.conn.close.assert_called_once()

    def test_output_fee_kept_separate(self):
        result = self.invoke(Reply(sample()))
        self.assertFalse(result["submitted"])
        self.assertEqual(result["input"]["amount"], "1.000000000")
        self.assertEqual(result["estimated_output"]["amount"], "50.000000")
        self.assertEqual(result["minimum_output"]["amount"], "49.750000")
        self.assertEqual(result["slippage_bps"], 50)
        self.assertEqual(result["quoted_fee"], {
            "token": "USDC", "amount": "0.200803", "base_units": "200803",
            "side": "output", "source": "provider", "bps": 40, "collection_ready": True,
        })
        self.assertEqual(result["review_url"], "https://www.bitpont.com/swap/sol/usdc/")

    def test_reverse_preserves_lamports_and_estimated_input_fee(self):
        env = sample(True)
        env["data"]["feeReady"] = False
        env["data"]["fee"].update(collectionAccountState="unavailable", account=None)
        result = self.invoke(Reply(env), {"sell": "USDC", "amount": "10.000000"})
        self.assertEqual(result["input"]["token"], "USDC")
        self.assertEqual(result["estimated_output"]["amount"], "0.200000001")
        self.assertEqual(result["minimum_output"]["amount"], "0.199000001")
        self.assertEqual(result["quoted_fee"]["amount"], "0.040000")
        self.assertEqual(result["quoted_fee"]["source"], "input-estimate")
        self.assertFalse(result["quoted_fee"]["collection_ready"])
        self.assertEqual(result["review_url"], "https://www.bitpont.com/swap/usdc/sol/")

    def test_boundary_inputs_do_not_use_floats(self):
        for token, amount, units in [
            ("SOL", "0.000000001", "1"), ("USDC", "0.000001", "1"),
            ("SOL", "18446744073.709551615", "18446744073709551615"),
            ("USDC", "18446744073709.551615", "18446744073709551615"),
        ]:
            with self.subTest(amount=amount):
                args = {"sell": token, "amount": amount}
                self.assertEqual(plugin._request_body(args)["amount"], units)

    def test_reject_invalid_amount_without_network_access(self):
        for amount in (True, None, [], {}, 0, 0.1, "", "0", "0.0", "01", ".1", "1.", "-2",
                       "+1", "1e2", " 1", "1\n", "１２", "0.0000000001", "18446744073.709551616"):
            with self.subTest(amount=amount):
                result = self.invoke(Reply(), {"sell": "SOL", "amount": amount})
                self.assertIn("error", result)
        self.client.assert_not_called()

    def test_reject_unknown_pair_extra_fields_or_usdc_precision(self):
        for args in ([], None, {}, {**ARGS, "wallet": "private"}, {**ARGS, "url": "private"},
                     {**ARGS, "slippageBps": 100}, {**ARGS, "sell": ["SOL"]},
                     {**ARGS, "sell": "BTC"}, {"sell": "USDC", "amount": "0.0000001"}):
            with self.subTest(args=args):
                self.assertIn("error", self.invoke(Reply(), args))
        self.client.assert_not_called()

    def test_non_available_or_unusable_response_has_no_link(self):
        for env in (None, [], {}, {"data": None}, {**sample(), "error": "private"},
                    {**sample(), "requestId": " "}, {**sample(), "data": None},
                    *({**sample(), "state": state} for state in ("partial", "stale", "unavailable"))):
            with self.subTest(envelope=env):
                self.assertEqual(set(self.invoke(Reply(env))), {"error"})

    def test_mismatched_response_or_impossible_minimum(self):
        for key, value in [
            ("amount", "1"), ("amount", 1000000000), ("inputMint", "wrong"),
            ("outputMint", "wrong"), ("slippageBps", 50.0), ("slippageBps", 40),
            ("submitted", True), ("submitted", 0), ("feeReady", 1), ("fee", None),
            ("minOut", "50000001"), ("minOut", "49749999"), ("minOut", "0"),
            ("outAmount", "1e6"), ("outAmount", -1), ("outAmount", "18446744073709551616"),
        ]:
            with self.subTest(key=key, value=value):
                env = sample()
                env["data"][key] = value
                self.assertEqual(set(self.invoke(Reply(env))), {"error"})

    def test_reject_missing_or_invalid_fee(self):
        for key, value in [
            ("mint", SOL), ("side", "unknown"), ("amountSource", "input-estimate"),
            ("amountSource", "private"), ("amount", "-4"), ("amount", "01"),
            ("amount", 1000), ("bps", 10000), ("bps", False), ("feeBps", 41),
        ]:
            with self.subTest(key=key, value=value):
                env = sample()
                env["data"]["fee"][key] = value
                self.assertIn("error", self.invoke(Reply(env)))
        env = sample(True)
        env["data"]["fee"]["amount"] = "10000000"
        self.assertIn("error", self.invoke(Reply(env), {"sell": "USDC", "amount": "10"}))

    def test_reject_unverified_fee_terms_without_a_review_link(self):
        for change in (
            {"bps": 39, "feeBps": 39}, {"bps": 0, "feeBps": 0, "amount": "0"},
            {"recipient": SOL}, {"account": SOL}, {"account": None},
            {"collectionAccountState": "missing"}, {"amount": "0"}, {"amount": "200805"},
        ):
            with self.subTest(change=change):
                env = sample()
                env["data"]["fee"].update(change)
                self.assertEqual(set(self.invoke(Reply(env))), {"error"})
        for key in ("feeBps", "recipient", "account", "collectionAccountState"):
            with self.subTest(missing=key):
                env = sample()
                del env["data"]["fee"][key]
                self.assertEqual(set(self.invoke(Reply(env))), {"error"})

    def test_sol_fee_requires_the_wrapped_sol_treasury_account_in_both_directions(self):
        for reverse, side, amount, args in (
            (False, "input", "4000000", ARGS),
            (True, "output", "803212", {"sell": "USDC", "amount": "10"}),
        ):
            with self.subTest(side=side):
                env = sample(reverse)
                fee = env["data"]["fee"]
                fee.update(side=side, amount=amount, mint=SOL, amountSource="provider")
                # A well-formed USDC account is still wrong for a fee in SOL.
                self.assertEqual(set(self.invoke(Reply(env), args)), {"error"})
                fee["account"] = "B3HiHN6tDz2frTVYCn29fcS8n1qV1jmR3Q27PPhvqrzh"
                self.assertTrue(self.invoke(Reply(env), args)["quoted_fee"]["collection_ready"])

    def test_allow_one_unit_rounding_only_on_output_fees(self):
        for amount in ("200802", "200804"):
            env = sample()
            env["data"]["fee"]["amount"] = amount
            self.assertEqual(self.invoke(Reply(env))["quoted_fee"]["base_units"], amount)
        env = sample(True)
        env["data"]["fee"]["amount"] = "40001"
        self.assertIn("error", self.invoke(Reply(env), {"sell": "USDC", "amount": "10"}))

    def test_reject_stale_or_incomplete_quotes_even_when_marked_available(self):
        for key, value in (("stale", True), ("partial", True), ("freshness", "stale"),
                           ("status", "expired"), ("expired", True), ("expiresAt", 1), ("servedAt", 1)):
            for nested in (True, False):
                with self.subTest(nested=nested, key=key):
                    env = sample()
                    (env["data"] if nested else env)[key] = value
                    self.assertEqual(set(self.invoke(Reply(env))), {"error"})

    def test_accept_fresh_quote_with_explicit_deadline(self):
        now = time_ns() // 1_000_000
        env = sample()
        env["servedAt"] = now - 1000
        env["data"]["expiresAt"] = now + 10000
        self.assertEqual(self.invoke(Reply(env))["status"], "estimate")

    def test_service_text_and_injected_link_do_not_reach_agent(self):
        env = sample()
        env["data"]["review_url"] = "https://untrusted.invalid"
        env["data"]["message"] = "private"
        result = self.invoke(Reply(env))
        self.assertEqual(result["status"], "estimate")
        for value in ("untrusted", "redacted-id", "private", "hidden", env["data"]["fee"]["recipient"]):
            self.assertNotIn(value, json.dumps(result))

    def test_parseable_quote_must_fill_the_declared_http_body(self):
        body = json.dumps(sample()).encode()
        for missing in (0, 12):
            with self.subTest(missing=missing):
                self.conn.reset_mock()
                headers = ("HTTP/1.1 200 OK\r\nContent-Type: application/json\r\n"
                           f"Content-Length: {len(body) + missing}\r\n\r\n")
                sock = Mock()
                sock.makefile.return_value = io.BytesIO(headers.encode() + body)
                response = HTTPResponse(sock)
                response.begin()
                result = self.invoke(response)
                if missing:
                    self.assertEqual(set(result), {"error"})
                else:
                    self.assertEqual(result["status"], "estimate")
                self.conn.request.assert_called_once()
                self.conn.close.assert_called_once()

    def test_invalid_json_and_wrong_content_type(self):
        data = json.dumps(sample()).encode()
        for reply in (
            Reply(b"private"), Reply(data, mime="text/html"), Reply(b"\xff"),
            Reply(data + b" " * 65537), Reply(b'{"state":"stale",' + data[1:]),
            Reply(b'{"extra":NaN,' + data[1:]),
        ):
            self.assertEqual(set(self.invoke(reply)), {"error"})

    def test_no_retry_or_redirect(self):
        self.assertEqual(set(self.invoke(Reply(sample(), status=206))), {"error"})
        for status in (301, 307, 400, 429, 502):
            with self.subTest(status=status):
                self.conn.reset_mock()
                result = self.invoke(Reply(b"private", status=status))
                self.assertEqual(set(result), {"error"})
                self.assertNotIn("private", result["error"])
                if status == 429:
                    self.assertIn("rate limit", result["error"])
                self.conn.request.assert_called_once()
                self.conn.close.assert_called_once()

    def test_timeout_does_not_leak_details(self):
        self.conn.getresponse.side_effect = TimeoutError("private")
        result = self.invoke(Reply(sample()))
        self.assertEqual(set(result), {"error"})
        self.assertNotIn("private", result["error"])
        self.conn.request.assert_called_once()
        self.conn.close.assert_called_once()


if __name__ == "__main__":
    unittest.main()
