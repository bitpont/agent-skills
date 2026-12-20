"""Write with --write or verify the individual, text-only Bitpont skill downloads."""
from io import BytesIO
from pathlib import Path
import sys
import zipfile

folder = Path(__file__).resolve().parent
repo = folder.parent
sources = {name: repo / "skills" / name for name in (
    "bitpont-bridge-discovery", "bitpont-gmx-interest", "bitpont-jupiter-vault",
    "bitpont-solana-quote", "bitpont-swap-direction",
)}
sources["token-identity"] = repo / "plugins/bitpont-networks/skills/token-identity"


def package(name, source):
    files = {"SKILL.md": source / "SKILL.md", "LICENSE": repo / "LICENSE"}
    if name == "token-identity":
        files["networks.md"] = source / "networks.md"
    out = BytesIO()
    with zipfile.ZipFile(out, "w") as archive:
        for filename, path in files.items():
            if path.resolve() != path or not path.is_file():
                raise ValueError(f"Expected regular file {path}")
            text = path.read_text(encoding="utf-8")
            if filename == "SKILL.md" and not text.startswith(f"---\nname: {name}\n"):
                raise ValueError(f"Skill identity changed in {path}")
            info = zipfile.ZipInfo(f"{name}/{filename}", (2026, 12, 20, 0, 0, 0))
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            archive.writestr(info, text.encode("utf-8"), compress_type=zipfile.ZIP_STORED)
    return out.getvalue()


def main():
    if sys.argv[1:] not in (["--write"], ["--check"]):
        raise SystemExit("Pass --write to build the downloads or --check to verify them")
    readme = (repo / "README.md").read_text(encoding="utf-8")
    for name, source in sources.items():
        path = folder / f"{name}.zip"
        if path.is_symlink():
            raise ValueError(f"Unexpected symlink {path}")
        payload = package(name, source)
        if sys.argv[1] == "--write":
            path.write_bytes(payload)
        if path.read_bytes() != payload:
            raise ValueError(f"Refresh {name}.zip from its reviewed source")
        if f"](https://raw.githubusercontent.com/bitpont/agent-skills/main/downloads/{name}.zip)" not in readme:
            raise ValueError(f"Missing download link for {name}")
    if {p.stem for p in folder.glob("*.zip")} != set(sources):
        raise ValueError("Check the download list")
    print(f"Verified {len(sources)} standalone skill ZIPs.")


if __name__ == "__main__":
    main()
