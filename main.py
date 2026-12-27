from pathlib import Path

ENTRY = "Give me five more minutes and I swear I'll pay rent early, fold laundry the same day, and never negotiate with appliances again."


def main() -> None:
    output_dir = Path("/output")
    output_dir.mkdir(parents=True, exist_ok=True)
    (output_dir / "entry.txt").write_text(ENTRY, encoding="utf-8")


if __name__ == "__main__":
    main()
