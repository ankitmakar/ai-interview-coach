"""
Confidence & Communication Analyzer
Analyzes text responses for quality metrics
"""
from typing import List, Dict, Any
import re


FILLER_WORDS = [
    "um", "uh", "like", "you know", "basically", "literally",
    "actually", "sort of", "kind of", "i mean", "right",
    "ah", "hmm", "er", "just", "okay so", "so like"
]

CONFIDENT_MARKERS = [
    "i believe", "i'm confident", "i have experience",
    "i successfully", "i led", "i built", "i achieved",
    "i implemented", "i designed", "i managed", "in my experience"
]

WEAK_MARKERS = [
    "i think maybe", "i'm not sure but", "probably", "i guess",
    "maybe i could", "i don't really", "not really sure"
]

POWER_WORDS = [
    "achieved", "built", "created", "designed", "developed",
    "established", "executed", "improved", "increased", "launched",
    "led", "managed", "optimized", "produced", "reduced", "solved"
]


async def analyze_responses(answers: List[str]) -> Dict[str, Any]:
    """Analyze all interview answers and return comprehensive metrics"""

    if not answers:
        return {
            "overall_score": 0,
            "confidence_score": 0,
            "clarity_score": 0,
            "filler_words": {},
            "filler_word_count": 0,
            "word_count": 0,
            "avg_response_length": 0
        }

    all_filler_words = {}
    total_words = 0
    confidence_scores = []
    clarity_scores = []

    for answer in answers:
        result = analyze_single_response(answer)
        total_words += result["word_count"]

        for word, count in result["filler_words"].items():
            all_filler_words[word] = all_filler_words.get(word, 0) + count

        confidence_scores.append(result["confidence_score"])
        clarity_scores.append(result["clarity_score"])

    avg_confidence = sum(confidence_scores) / len(confidence_scores) if confidence_scores else 50
    avg_clarity = sum(clarity_scores) / len(clarity_scores) if clarity_scores else 50
    total_filler = sum(all_filler_words.values())
    filler_penalty = min(30, total_filler * 2)

    overall_score = max(0, min(100, int((avg_confidence * 0.4) + (avg_clarity * 0.4) + (20 - filler_penalty * 0.2))))

    return {
        "overall_score": overall_score,
        "confidence_score": int(avg_confidence),
        "clarity_score": int(avg_clarity),
        "filler_words": all_filler_words,
        "filler_word_count": total_filler,
        "word_count": total_words,
        "avg_response_length": total_words // len(answers) if answers else 0
    }


def analyze_single_response(text: str) -> Dict[str, Any]:
    """Analyze a single response"""
    text_lower = text.lower()
    words = text.split()
    word_count = len(words)

    # Count filler words
    filler_count = {}
    for filler in FILLER_WORDS:
        count = len(re.findall(r'\b' + re.escape(filler) + r'\b', text_lower))
        if count > 0:
            filler_count[filler] = count

    total_fillers = sum(filler_count.values())

    # Confidence score
    confident_hits = sum(1 for marker in CONFIDENT_MARKERS if marker in text_lower)
    weak_hits = sum(1 for marker in WEAK_MARKERS if marker in text_lower)
    power_hits = sum(1 for word in POWER_WORDS if word in text_lower)

    confidence_score = 60  # Base score
    confidence_score += confident_hits * 8
    confidence_score += power_hits * 5
    confidence_score -= weak_hits * 10
    confidence_score -= (total_fillers / max(word_count, 1)) * 100
    confidence_score = max(0, min(100, confidence_score))

    # Clarity score based on structure and length
    sentences = [s.strip() for s in re.split(r'[.!?]+', text) if s.strip()]
    avg_sentence_length = word_count / max(len(sentences), 1)

    clarity_score = 50
    if 100 <= word_count <= 300:  # Good response length
        clarity_score += 25
    elif word_count > 300:
        clarity_score += 15
    elif word_count < 50:
        clarity_score -= 15

    if 10 <= avg_sentence_length <= 25:  # Good sentence structure
        clarity_score += 20
    
    clarity_score -= (total_fillers / max(word_count, 1)) * 50
    clarity_score = max(0, min(100, clarity_score))

    return {
        "word_count": word_count,
        "filler_words": filler_count,
        "total_fillers": total_fillers,
        "confidence_score": confidence_score,
        "clarity_score": clarity_score,
        "sentence_count": len(sentences)
    }
