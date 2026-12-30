"""Pydantic request/response schemas for the API."""

from __future__ import annotations

import re

from typing import Literal

from pydantic import BaseModel, Field, field_validator


class AnalyzeRequest(BaseModel):
    # Empty text is allowed here; the detector returns
    # "insufficient_evidence" for it instead of a validation error.
    text: str = Field(default="", max_length=10000)
    # Preferred explanation language. All three languages are returned so
    # existing clients keep working; "ta" is the Tamil extension.
    language: Literal["en", "si", "ta"] = "en"


class Indicator(BaseModel):
    category: str
    matched_text: str
    weight: int
    explanation_en: str
    explanation_si: str
    explanation_ta: str = ""


class AnalyzeResponse(BaseModel):
    risk_category: str  # low | moderate | high | insufficient_evidence
    score: int  # 0-100
    indicators: list[Indicator]
    guidance_en: str
    guidance_si: str
    guidance_ta: str = ""
    disclaimer: str
    disclaimer_en: str = ""
    disclaimer_si: str = ""
    disclaimer_ta: str = ""


class ExtractResponse(BaseModel):
    text: str


class FeedbackRequest(BaseModel):
    rating: int = Field(ge=1, le=5)
    comment: str | None = Field(default=None, max_length=1000)


class FeedbackResponse(BaseModel):
    id: int
    message: str


class RuleIn(BaseModel):
    """Fields an admin supplies when creating/updating a rule."""

    category: str = Field(min_length=1, max_length=64)
    pattern: str = Field(min_length=1, max_length=1000)
    weight: int = Field(ge=0, le=100)
    explanation_en: str = Field(min_length=1, max_length=1000)
    explanation_si: str = Field(min_length=1, max_length=1000)
    # Optional for backwards compatibility with existing admin clients;
    # detector falls back to English when a legacy rule has no Tamil yet.
    explanation_ta: str = Field(default="", max_length=1000)
    active: bool = True

    @field_validator("pattern")
    @classmethod
    def pattern_must_be_valid_regex(cls, value: str) -> str:
        try:
            re.compile(value)
        except re.error as exc:
            raise ValueError(f"pattern is not a valid regular expression: {exc}")
        return value


class RuleOut(RuleIn):
    id: int
