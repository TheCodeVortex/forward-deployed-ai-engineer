"""Estimate how many weeks the FDE Path curriculum takes at your pace.

Edit the three settings below, then run. Times are rough averages per lesson,
including exercises; capstones are multi-day projects.
"""

HOURS_PER_WEEK = 6  # how much time you can give this, honestly
SKIP = {"Engineering foundations"}  # tracks you already know well
START_WEEK = 1

# (track, lessons, average minutes per lesson)
TRACKS = [
    ("Start here", 6, 20),
    ("Engineering foundations", 19, 45),
    ("LLM fundamentals", 9, 35),
    ("Building with the Claude API", 15, 45),
    ("Prompt and context engineering", 9, 40),
    ("Retrieval and RAG", 11, 50),
    ("Agents", 12, 55),
    ("Evals and quality", 8, 50),
    ("Production and LLMOps", 8, 45),
    ("Security, privacy, and compliance", 7, 40),
    ("Customer-facing craft", 11, 35),
    ("Case studies", 4, 90),
    ("Capstone projects", 5, 480),
    ("Career", 7, 40),
]

minutes_per_week = HOURS_PER_WEEK * 60
elapsed = 0  # minutes of study so far

print(f"{'Track':<36}{'Hours':>7}  Finished by")
print("-" * 58)
for name, lessons, minutes in TRACKS:
    if name in SKIP:
        print(f"{name:<36}{'skip':>7}")
        continue
    elapsed += lessons * minutes
    week = START_WEEK + -(-elapsed // minutes_per_week) - 1  # ceiling division
    print(f"{name:<36}{lessons * minutes / 60:>7.1f}  week {week}")

print("-" * 58)
print(f"Total: {elapsed / 60:.0f} hours, about {elapsed / minutes_per_week:.0f} weeks "
      f"at {HOURS_PER_WEEK} hours a week.")
