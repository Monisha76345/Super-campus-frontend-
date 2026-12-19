import type {
  CampusClub,
  ClubAchievement,
  ClubPost,
} from "@/features/connect/types/connect.types";

/** Showcase posts shown until the club channel feed is served by the API. */
export function sampleClubPosts(club: CampusClub): ClubPost[] {
  return [
    {
      id: `post-1-${club.id}`,
      clubId: club.id,
      clubName: club.name,
      title: `${club.name} Fall Hackathon & Workshop 2026 Recap 🚀`,
      content: `Excited to announce that over 180+ students participated in our flagship technical workshop this past weekend! Special shoutout to our mentor leads and collegiate team who guided 30+ innovative project prototypes. More workshops coming next month!`,
      likes: 42,
      isLiked: false,
      commentsCount: 8,
      createdAt: "2 days ago",
    },
    {
      id: `post-2-${club.id}`,
      clubId: club.id,
      clubName: club.name,
      title: `Welcoming our 2026 Core Executive Committee 🌟`,
      content: `Congratulations to all student leads selected for this academic year! Together we will lead collegiate symposiums, organize inter-college competitions, and drive hands-on skill sprints. Connect with us in the roster tab to collaborate!`,
      likes: 67,
      isLiked: true,
      commentsCount: 14,
      createdAt: "1 week ago",
    },
  ];
}

/** Showcase awards shown when the club has none recorded yet. */
export function sampleClubAchievements(club: CampusClub): ClubAchievement[] {
  return [
    {
      id: `ach-1-${club.id}`,
      clubId: club.id,
      title: "National Collegiate Innovation Champion",
      description:
        "Awarded 1st place among 120+ collegiate teams for autonomous design and campus sustainability solutions.",
      badgeText: "National 1st Prize 🏆",
      date: "October 2026",
    },
    {
      id: `ach-2-${club.id}`,
      clubId: club.id,
      title: "Best Student Chapter Excellence Award",
      description:
        "Recognized by college administration for holding 12+ technical workshops, peer mentorship circles, and community demos.",
      badgeText: "Gold Chapter Rating ⭐",
      date: "August 2026",
    },
    {
      id: `ach-3-${club.id}`,
      clubId: club.id,
      title: "Inter-College Hackathon 2026 Winners",
      description:
        "Team clinched runner-up position in smart campus automation category with open-source project submission.",
      badgeText: "Runner-Up Award 🥈",
      date: "June 2026",
    },
  ];
}
