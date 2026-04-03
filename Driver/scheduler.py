import calendar
from datetime import date

DRIVER_NAME = "PROBOX"
SACCO_NAME = "SUAM DRIVERS SACCO P.O BOX, BUKWO"
STAGE = "SUAM STAGE"
YEAR = 2025         
MONTH = 10           
NUMBERS = ["803","374","869","740","209","659","675","019","988","310","074","379","453"]

# ------------------------------------------------
def generate_chart(year, month, numbers):
    days_in_month = calendar.monthrange(year, month)[1]
    current = numbers.copy()
    chart = []
    for day in range(1, days_in_month + 1):
        d = date(year, month, day)
        # skip Sundays
        if d.weekday() == 6:
            continue
        # store (day number + rotation)
        chart.append((day, current.copy()))
        # rotate to the right for next day
        current = [current[-1]] + current[:-1]
    return chart

chart = generate_chart(YEAR, MONTH, NUMBERS)

# ---- Helper for 1st, 2nd, 3rd, etc. ----
def ordinal(n):
    if 10 <= n % 100 <= 20:
        suffix = "th"
    else:
        suffix = {1: "st", 2: "nd", 3: "rd"}.get(n % 10, "th")
    return str(n) + suffix

# Format date like "1st October 2025"
formatted_date = f"{ordinal(1)} {date(YEAR, MONTH, 1).strftime('%B %Y')}"

# ---- Print ----
print(f"{DRIVER_NAME}'S CHART FOR {SACCO_NAME}")
print(f"{STAGE} — {formatted_date}\n")

# print header row
print("DAY\t" + "\t".join(NUMBERS))

# print each day’s rotation
for day, seq in chart:
    print(f"{day}\t" + "\t".join(seq))

print("\nSIGN;…………………………………………….\n              VICE CHAIRMAN")
