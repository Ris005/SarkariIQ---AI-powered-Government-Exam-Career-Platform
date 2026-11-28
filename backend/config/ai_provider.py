import json
import logging
import os

import requests

from .gemini import DEFAULT_DEADLINE, gemini_text as gemini_generate

logger = logging.getLogger(__name__)

OPENAI_RESPONSES_URL = "https://api.openai.com/v1/responses"


def openai_text(prompt, system=None, max_tokens=4096, timeout=30, retries=1):
    api_key = os.environ.get("OPENAI_API_KEY", "")
    if not api_key:
        return None

    model = os.environ.get("OPENAI_API_MODEL", "gpt-4o-mini")
    input_items = []
    if system:
        input_items.append({"role": "system", "content": system})
    input_items.append({"role": "user", "content": prompt})

    payload = {
        "model": model,
        "input": input_items,
        "max_output_tokens": max_tokens,
    }
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
    }

    for _ in range(retries):
        try:
            response = requests.post(
                OPENAI_RESPONSES_URL,
                json=payload,
                headers=headers,
                timeout=timeout,
            )
            if response.status_code != 200:
                logger.warning("OpenAI HTTP %s: %s", response.status_code, response.text[:200])
                continue
            data = response.json()
            text_parts = []
            for item in data.get("output", []):
                if item.get("type") != "message":
                    continue
                for content in item.get("content", []):
                    if content.get("type") in ("output_text", "text"):
                        text_parts.append(content.get("text", ""))
            text = "".join(text_parts).strip()
            if text:
                return text
        except requests.RequestException:
            logger.exception("OpenAI request failed")
    return None


def ai_text(prompt, system=None, max_tokens=4096, timeout=30, deadline=DEFAULT_DEADLINE):
    text = openai_text(prompt, system=system, max_tokens=max_tokens, timeout=timeout)
    if text:
        return text
    return gemini_generate(
        prompt,
        system=system,
        max_tokens=max_tokens,
        timeout=timeout,
        deadline=deadline,
    )


def ai_json(prompt, system=None, max_tokens=4096, timeout=30):
    text = ai_text(prompt, system=system, max_tokens=max_tokens, timeout=timeout)
    if not text:
        return None
    cleaned = text.strip()
    if cleaned.startswith("```"):
        cleaned = cleaned.split("\n", 1)[-1].rsplit("```", 1)[0].strip()
    try:
        return json.loads(cleaned)
    except json.JSONDecodeError:
        return None
