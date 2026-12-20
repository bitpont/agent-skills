"""Read-only SOL/USDC estimates for Hermes. No wallet access."""

import http.client
import json
import re
from datetime import datetime, timezone

_HOST = "www.bitpont.com"
_PATH = "/api/v1/agent/swap/solana/quote"
_MAX_BYTES = 65536
_MAX_UNITS = (1 << 64) - 1
_BPS = 50
_FEE_BPS = 40
_TREASURY = "Dy1rNjNSqYNtdCj2YqKFLp4uytBXEUW712PGatynn74H"
_FEE_ACCOUNTS = {
    "SOL": "B3HiHN6tDz2frTVYCn29fcS8n1qV1jmR3Q27PPhvqrzh",
    "USDC": "3jxYbKdyyVvnucTBMnUEXGiK6BCJvFHuDUcJx9qUCptA",
}
_MINTS = {
    "SOL": "So11111111111111111111111111111111111111112",
    "USDC": "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
}
_DECIMALS = {"SOL": 9, "USDC": 6}
_PAIRS = {
    "SOL": ("USDC", "https://www.bitpont.com/swap/sol/usdc/"),
    "USDC": ("SOL", "https://www.bitpont.com/swap/usdc/sol/"),
}
_NAME = "bitpont_solana_quote"
_SCHEMA = {
    "name": _NAME,
    "description": (
        "Request one read-only SOL to USDC or USDC to SOL estimate on Solana "
        "from Bitpont at 50 bps slippage. Show the quoted minimum, fee and "
        "pair link for manual review. No wallet, signing or execution. "
        "Use only for an explicitly requested quote."
    ),
    "parameters": {
        "type": "object",
        "properties": {
            "sell": {
                "type": "string",
                "enum": ["SOL", "USDC"],
                "description": "Token to sell. The other token is the output.",
            },
            "amount": {
                "type": "string",
                "description": (
                    "Exact input in whole-token units, e.g. '0.125' SOL or '10' USDC. "
                    "Use at most 9 decimals for SOL or 6 for USDC."
                ),
            },
        },
        "required": ["sell", "amount"],
        "additionalProperties": False,
    },
}


class _Unavailable(Exception):
    """An HTTP status, never the untrusted response body."""


def _units(value, *, zero_ok=False):
    if not isinstance(value, str) or not re.fullmatch(r"0|[1-9][0-9]{0,19}", value):
        raise ValueError("Invalid integer amount")
    number = int(value)
    if number > _MAX_UNITS or (not zero_ok and not number):
        raise ValueError("Amount outside range")
    return number


def _request_body(args):
    if not isinstance(args, dict) or set(args) != {"sell", "amount"}:
        raise ValueError("Expected sell and amount")
    sell, amount = args["sell"], args["amount"]
    if not isinstance(sell, str) or sell not in _PAIRS:
        raise ValueError("Unsupported input token")
    if not isinstance(amount, str) or not re.fullmatch(r"(?:0|[1-9][0-9]{0,19})(?:\.[0-9]{1,9})?", amount):
        raise ValueError("Expected a decimal string")
    whole, _, fraction = amount.partition(".")
    places = _DECIMALS[sell]
    if len(fraction) > places:
        raise ValueError("Too many decimals")
    raw = (whole + fraction.ljust(places, "0")).lstrip("0") or "0"
    _units(raw)
    buy, _ = _PAIRS[sell]
    return {
        "inputMint": _MINTS[sell],
        "outputMint": _MINTS[buy],
        "amount": raw,
        "slippageBps": _BPS,
    }


def _unique_fields(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            raise ValueError("Duplicate JSON field")
        result[key] = value
    return result


def _invalid_constant(_):
    raise ValueError("Invalid JSON number")


def _fetch(body):
    # A single fixed TLS destination. http.client does not follow redirects.
    conn = http.client.HTTPSConnection(_HOST, timeout=12)
    try:
        conn.request(
            "POST",
            _PATH,
            body=json.dumps(body, separators=(",", ":")),
            headers={
                "Content-Type": "application/json",
                "User-Agent": "Bitpont-Hermes/0.2.0",
                "Accept": "application/json",
            },
        )
        with conn.getresponse() as response:
            if response.status != 200:
                raise _Unavailable(response.status)
            if response.headers.get_content_type() != "application/json":
                raise ValueError("No JSON response")
            data = response.read(_MAX_BYTES + 1)
            if len(data) > _MAX_BYTES:
                raise ValueError("Oversized response")
            # A bounded HTTPResponse.read() can return early without raising IncompleteRead.
            remaining = getattr(response, "length", None)
            if remaining:
                raise http.client.IncompleteRead(data, remaining)
            return json.loads(
                data.decode("utf-8"),
                object_pairs_hook=_unique_fields,
                parse_constant=_invalid_constant,
            )
    finally:
        conn.close()


def _quantity(units, token):
    places = _DECIMALS[token]
    whole, fraction = divmod(units, 10**places)
    return {
        "token": token,
        "amount": f"{whole}.{fraction:0{places}d}",
        "base_units": str(units),
    }


def _fee_details(data, sell, buy):
    fee = data["fee"]
    ready = data["feeReady"]
    side = fee["side"]
    source = fee["amountSource"]
    if type(ready) is not bool or side not in ("input", "output"):
        raise ValueError("Invalid fee side or readiness")
    token = sell if side == "input" else buy
    if fee["mint"] != _MINTS[token] or source not in ("provider", side + "-estimate"):
        raise ValueError("Inconsistent fee denomination or source")
    if any(type(fee[k]) is not int or fee[k] != _FEE_BPS for k in ("bps", "feeBps")):
        raise ValueError("Invalid fee rate")
    account, state = fee["account"], fee["collectionAccountState"]
    if fee["recipient"] != _TREASURY or state not in ("ready", "missing", "invalid", "unavailable"):
        raise ValueError("Invalid fee recipient or account state")
    if account is None:
        if state == "ready":
            raise ValueError("Missing fee account")
    elif account != _FEE_ACCOUNTS[token]:
        raise ValueError("Invalid fee account")
    units = _units(fee["amount"], zero_ok=True)
    if ready != (state == "ready" and units > 0):
        raise ValueError("Inconsistent collection readiness")
    # Output is already net of the quoted fee. Allow one base unit of rounding.
    if side == "input":
        expected = int(data["amount"]) * _FEE_BPS // 10000
    else:
        expected = int(data["outAmount"]) * _FEE_BPS // (10000 - _FEE_BPS)
    if abs(units - expected) > (0 if side == "input" else 1):
        raise ValueError("Invalid fee amount")
    return {
        **_quantity(units, token),
        "side": side,
        "source": source,
        "bps": _FEE_BPS,
        "collection_ready": ready,
    }


def _check_current(item, now_ms):
    unavailable = ("degraded", "partial", "stale", "expired", "unavailable", "error", "pending")
    if (item.get("error") is not None or item.get("state", "available") != "available"
            or item.get("available") is False or item.get("status") in unavailable
            or item.get("freshness") in unavailable
            or any(item.get(k) for k in ("stale", "partial", "isPartial", "degraded", "expired", "submitted", "executable"))):
        raise ValueError("Incomplete quote")
    served, expiry = item.get("servedAt"), item.get("expiresAt")
    if served is not None and (type(served) is not int or not now_ms - 20000 < served <= now_ms + 30000):
        raise ValueError("Invalid quote time")
    if expiry is not None and (type(expiry) is not int or expiry <= max(now_ms, served or 0)):
        raise ValueError("Expired quote")


def _quote(result, body, sell):
    if result["state"] != "available":
        raise ValueError("Unavailable quote")
    if not isinstance(result["requestId"], str) or not result["requestId"].strip():
        raise ValueError("Missing request ID")
    data = result["data"]
    received = datetime.now(timezone.utc)
    for item in (result, data):
        _check_current(item, int(received.timestamp() * 1000))
    if data["submitted"] is not False or type(data["slippageBps"]) is not int:
        raise ValueError("Expected an unsubmitted quote")
    if any(data[key] != value for key, value in body.items()):
        raise ValueError("Quote differs from request")
    output, minimum = _units(data["outAmount"]), _units(data["minOut"])
    # Reject a minimum weaker than the requested tolerance, allowing unit rounding.
    if not output * (10000 - _BPS) // 10000 <= minimum <= output:
        raise ValueError("Invalid quoted minimum")
    buy, review_url = _PAIRS[sell]
    return {
        "status": "estimate",
        "network": "Solana",
        "received_at_utc": received.isoformat(timespec="seconds"),
        "input": _quantity(int(body["amount"]), sell),
        "estimated_output": _quantity(output, buy),
        "minimum_output": _quantity(minimum, buy),
        "slippage_bps": _BPS,
        "quoted_fee": _fee_details(data, sell, buy),
        "submitted": False,
        "review_url": review_url,
        "review": (
            "Estimate only. No transaction was prepared. The link opens the pair. "
            "Re-enter the amount and check a fresh quote, slippage, minimum, "
            "Bitpont fee and network costs before any wallet approval. "
            "The fee is shown separately. It has not been collected."
        ),
    }


def quote(args: dict, **kwargs) -> str:
    """Return a structured estimate or a local error without echoing raw data."""
    try:
        body = _request_body(args)
    except ValueError:
        return json.dumps({"error": (
            "Supply only sell (SOL or USDC) and a positive decimal amount as text. "
            "Use at most 9 decimals for SOL or 6 for USDC within the u64 base-unit range."
        )})
    try:
        return json.dumps(_quote(_fetch(body), body, args["sell"]))
    except _Unavailable as exc:
        if exc.args[0] == 429:
            return json.dumps({"error": "Bitpont rate limit reached. Wait before requesting another quote."})
        return json.dumps({"error": f"Bitpont quote unavailable (HTTP {exc.args[0]}). No retry attempted."})
    except Exception:
        # Keep transport details and untrusted provider content out of the conversation.
        return json.dumps({"error": "No usable Bitpont quote. No retry or transaction attempted."})


def register(ctx):
    """Register one read-only tool through the public Hermes API."""
    ctx.register_tool(name=_NAME, toolset="bitpont", schema=_SCHEMA, handler=quote)
