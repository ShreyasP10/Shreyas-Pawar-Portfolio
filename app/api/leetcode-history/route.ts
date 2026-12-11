import { NextResponse } from "next/server";
import { LEETCODE_BADGE_ASSETS } from "@/lib/site/leetcode";

const USERNAME = "ShreyasPawar10";

interface CalendarPoint {
  date: string;
  count: number;
}

export async function GET() {
  const query = `
    query leetHistory($username: String!) {
      matchedUser(username: $username) {
        profile { ranking }
        submitStatsGlobal {
          acSubmissionNum { difficulty count submissions }
          totalSubmissionNum { difficulty count submissions }
        }
        userCalendar { streak totalActiveDays submissionCalendar }
        badges { id displayName icon creationDate }
      }
      userContestRanking(username: $username) {
        attendedContestsCount
        rating
        globalRanking
      }
      userContestRankingHistory(username: $username) {
        attended
        rating
        ranking
        contest { title startTime }
      }
    }
  `;

  try {
    const res = await fetch("https://leetcode.com/graphql", {
      method: "POST",
      headers: { "Content-Type": "application/json", Referer: "https://leetcode.com" },
      body: JSON.stringify({ query, variables: { username: USERNAME } }),
      next: { revalidate: 3600 },
    });

    if (!res.ok) return NextResponse.json({ error: "LeetCode fetch failed" }, { status: 502 });

    const json = await res.json();
    const user = json.data?.matchedUser;
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    const ranking: number = user.profile?.ranking ?? 0;
    const ac = user.submitStatsGlobal?.acSubmissionNum ?? [];
    const allAc = ac.find((d: { difficulty: string }) => d.difficulty === "All");
    const allTotal = user.submitStatsGlobal?.totalSubmissionNum?.find(
      (d: { difficulty: string }) => d.difficulty === "All"
    );
    const solved = {
      all: allAc?.count ?? 0,
      easy: ac.find((d: { difficulty: string }) => d.difficulty === "Easy")?.count ?? 0,
      medium: ac.find((d: { difficulty: string }) => d.difficulty === "Medium")?.count ?? 0,
      hard: ac.find((d: { difficulty: string }) => d.difficulty === "Hard")?.count ?? 0,
    };
    const acceptedSubmissions = allAc?.submissions ?? allAc?.count ?? 0;
    const totalSubmissions = allTotal?.submissions ?? 0;
    const acceptanceRate =
      totalSubmissions > 0
        ? Math.round((acceptedSubmissions / totalSubmissions) * 1000) / 10
        : null;
    const streak: number = user.userCalendar?.streak ?? 0;
    const totalActiveDays: number = user.userCalendar?.totalActiveDays ?? 0;

    // Parse submissionCalendar: stringified JSON { timestamp: count }
    let calendar: CalendarPoint[] = [];
    try {
      const raw = JSON.parse(user.userCalendar?.submissionCalendar ?? "{}") as Record<string, number>;
      calendar = Object.entries(raw)
        .map(([ts, count]) => {
          const d = new Date(Number(ts) * 1000);
          const date = d.toISOString().slice(0, 10);
          return { date, count };
        })
        .sort((a, b) => a.date.localeCompare(b.date));
    } catch {
      calendar = [];
    }

    const contestHistory = (json.data?.userContestRankingHistory ?? [])
      .filter((h: { attended: boolean }) => h.attended)
      .map((h: { rating: number; ranking: number; contest: { title: string; startTime: number } }) => ({
        title: h.contest.title,
        rating: Math.round(h.rating),
        ranking: h.ranking,
        date: new Date(h.contest.startTime * 1000).toISOString().slice(0, 10),
      }))
      .sort((a: { date: string }, b: { date: string }) => a.date.localeCompare(b.date));

    const contestRanking = json.data?.userContestRanking ?? null;
    const badges = (user.badges ?? [])
      .map(
        (badge: {
          id: string;
          displayName: string;
          icon: string;
          creationDate: string;
        }) => ({
          id: badge.id,
          name: badge.displayName,
          icon:
            LEETCODE_BADGE_ASSETS[badge.id] ??
            (badge.icon.startsWith("http")
              ? badge.icon
              : `https://leetcode.com${badge.icon}`),
          date: badge.creationDate,
        })
      )
      .sort((a: { date: string }, b: { date: string }) => b.date.localeCompare(a.date));

    // Fill gaps with zero so the chart always has a readable 90-day window.

    const last90: CalendarPoint[] = [];
    const now = Date.now();
    const map = new Map(calendar.map((p) => [p.date, p.count]));
    for (let i = 89; i >= 0; i--) {
      const date = new Date(now - i * 86_400_000).toISOString().slice(0, 10);
      last90.push({ date, count: map.get(date) ?? 0 });
    }

    return NextResponse.json({
      username: USERNAME,
      profileUrl: `https://leetcode.com/u/${USERNAME}/`,
      ranking,
      solved,
      streak,
      totalActiveDays,
      acceptanceRate,
      calendar,
      last90,
      contestHistory,
      contestRanking,
      badges,
    });
  } catch {
    return NextResponse.json({ error: "Failed to fetch" }, { status: 500 });
  }
}
