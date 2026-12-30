"""Evaluate the detector on the labeled sample messages.

Usage (from the backend directory):
    python evaluate.py

Loads ``../data/sample_messages.json``, runs the detector with the seeded
rule set (no database needed), predicts "scam" when the risk category is
moderate or high, and prints a confusion matrix with precision, recall,
F1, false-positive rate, accuracy and a per-language breakdown.

Note: the sample set is small and hand-written for this prototype, so
these numbers demonstrate the rule engine's behaviour on known patterns;
they are not a claim about performance on real-world message traffic.
"""

from __future__ import annotations

import json
import sys
from collections import defaultdict
from pathlib import Path

# Allow running as `python evaluate.py` from the backend directory.
sys.path.insert(0, str(Path(__file__).resolve().parent))

from app.detector import analyze_text  # noqa: E402
from app.seed_rules import SEED_RULES  # noqa: E402

DATA_PATH = Path(__file__).resolve().parent.parent / "data" / "sample_messages.json"


def metrics(tp: int, fp: int, tn: int, fn: int) -> dict:
    precision = tp / (tp + fp) if (tp + fp) else 0.0
    recall = tp / (tp + fn) if (tp + fn) else 0.0
    f1 = (
        2 * precision * recall / (precision + recall)
        if (precision + recall)
        else 0.0
    )
    fpr = fp / (fp + tn) if (fp + tn) else 0.0
    accuracy = (tp + tn) / (tp + fp + tn + fn) if (tp + fp + tn + fn) else 0.0
    return {
        "precision": precision,
        "recall": recall,
        "f1": f1,
        "false_positive_rate": fpr,
        "accuracy": accuracy,
    }


def main() -> None:
    samples = json.loads(DATA_PATH.read_text(encoding="utf-8"))

    tp = fp = tn = fn = 0
    per_language: dict[str, dict[str, int]] = defaultdict(
        lambda: {"tp": 0, "fp": 0, "tn": 0, "fn": 0}
    )
    mistakes: list[str] = []

    for sample in samples:
        result = analyze_text(sample["text"], SEED_RULES)
        predicted_scam = result["risk_category"] in ("moderate", "high")
        actual_scam = sample["label"] == "scam"
        lang_counts = per_language[sample["language"]]

        if predicted_scam and actual_scam:
            tp += 1
            lang_counts["tp"] += 1
        elif predicted_scam and not actual_scam:
            fp += 1
            lang_counts["fp"] += 1
            mistakes.append(
                f"FP {sample['id']} ({sample['language']}, "
                f"score={result['score']}, {result['risk_category']}): "
                f"{sample['text'][:80]}..."
            )
        elif not predicted_scam and actual_scam:
            fn += 1
            lang_counts["fn"] += 1
            mistakes.append(
                f"FN {sample['id']} ({sample['language']}, "
                f"score={result['score']}, {result['risk_category']}): "
                f"{sample['text'][:80]}..."
            )
        else:
            tn += 1
            lang_counts["tn"] += 1

    m = metrics(tp, fp, tn, fn)

    print(f"Sample messages: {len(samples)} "
          f"({tp + fn} scam, {tn + fp} legitimate)")
    print("Prediction rule: scam if risk_category in (moderate, high)\n")
    print("Confusion matrix")
    print(f"  True positives  (scam caught):        {tp}")
    print(f"  False negatives (scam missed):        {fn}")
    print(f"  False positives (legitimate flagged): {fp}")
    print(f"  True negatives  (legitimate passed):  {tn}\n")
    print(f"Precision:            {m['precision']:.3f}")
    print(f"Recall:               {m['recall']:.3f}")
    print(f"F1 score:             {m['f1']:.3f}")
    print(f"False-positive rate:  {m['false_positive_rate']:.3f}")
    print(f"Accuracy:             {m['accuracy']:.3f}\n")

    print("Per-language breakdown")
    for language in sorted(per_language):
        c = per_language[language]
        lm = metrics(c["tp"], c["fp"], c["tn"], c["fn"])
        total = sum(c.values())
        print(
            f"  {language:<9} n={total:<3} TP={c['tp']} FN={c['fn']} "
            f"FP={c['fp']} TN={c['tn']}  "
            f"precision={lm['precision']:.3f} recall={lm['recall']:.3f} "
            f"F1={lm['f1']:.3f} accuracy={lm['accuracy']:.3f}"
        )

    if mistakes:
        print("\nMisclassified samples")
        for line in mistakes:
            print(f"  {line}")


if __name__ == "__main__":
    main()
