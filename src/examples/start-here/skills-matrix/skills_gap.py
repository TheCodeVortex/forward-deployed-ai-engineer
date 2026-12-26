"""Turn your skills self-assessment into a ranked study list.

Rate yourself 0-3 on each skill (0 = never done it, 1 = aware, 2 = working,
3 = strong), then run. Skills are ranked by how far you are from "working",
weighted by how often the job needs them.
"""

# skill: (your rating, how much the job relies on it 1-3, track that teaches it)
SKILLS = {
    "Backend code in Python or TypeScript": (2, 3, "1. Engineering foundations"),
    "APIs, webhooks, and auth": (2, 3, "1. Engineering foundations"),
    "SQL and data wrangling": (1, 2, "1. Engineering foundations"),
    "Docker, cloud, and deployment": (1, 2, "8. Production and LLMOps"),
    "How LLMs behave and fail": (1, 3, "2. LLM fundamentals"),
    "Building with the Claude API": (0, 3, "3. Building with the Claude API"),
    "Prompt and context engineering": (1, 3, "4. Prompt and context engineering"),
    "Retrieval and RAG": (0, 2, "5. Retrieval and RAG"),
    "Agents, tools, and MCP": (0, 2, "6. Agents"),
    "Evals and measuring quality": (0, 3, "7. Evals and quality"),
    "Operating AI systems": (0, 2, "8. Production and LLMOps"),
    "Security and compliance": (1, 2, "9. Security, privacy, and compliance"),
    "Discovery and scoping": (1, 3, "10. Customer-facing craft"),
    "Explaining trade-offs to non-engineers": (2, 3, "10. Customer-facing craft"),
    "Writing": (2, 2, "10. Customer-facing craft"),
}

TARGET = 2  # "working": you can do it on a real project without help

gaps = []
for skill, (rating, weight, track) in SKILLS.items():
    gap = max(TARGET - rating, 0)
    if gap:
        gaps.append((gap * weight, skill, rating, track))

gaps.sort(key=lambda g: (-g[0], g[1]))  # highest priority, then A-Z

print("Your priorities, highest first:\n")
for rank, (score, skill, rating, track) in enumerate(gaps, start=1):
    print(f"{rank:>2}. {skill} (you: {rating}/3, priority {score})")
    print(f"    -> {track}")

strong = [s for s, (r, _, _) in SKILLS.items() if r >= TARGET]
print(f"\nAlready at working level: {len(strong)} of {len(SKILLS)} skills.")
