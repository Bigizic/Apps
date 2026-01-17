import SwiftUI

struct NotificationsView: View {
    private let reminderItems = Array(AnimeMockData.items.prefix(3))

    var body: some View {
        NavigationStack {
            ScrollView(.vertical, showsIndicators: false) {
                VStack(spacing: 18) {
                    HStack {
                        Text("Notifications")
                            .font(Theme.titleFont(size: 22))
                            .foregroundColor(.white)
                        Spacer()
                    }
                    .padding(.horizontal, 24)

                    ForEach(reminderItems) { anime in
                        ReminderCard(anime: anime)
                            .padding(.horizontal, 24)
                    }
                }
                .padding(.top, 24)
                .padding(.bottom, 120)
            }
            .background(Theme.background)
            .navigationBarHidden(true)
        }
    }
}

private struct ReminderCard: View {
    let anime: Anime

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack {
                VStack(alignment: .leading, spacing: 6) {
                    Text(anime.title)
                        .font(Theme.titleFont(size: 18))
                        .foregroundColor(.white)

                    Text("Episode \(anime.nextEpisodeNumber) \(CountdownFormatter.timeRemaining(until: anime.nextEpisodeDate))")
                        .font(Theme.bodyFont(size: 13))
                        .foregroundColor(Theme.accent)
                }

                Spacer()

                Image(systemName: "bell.fill")
                    .foregroundColor(Theme.accent)
            }

            Text("Active reminders: 3 days, 1 day, release day")
                .font(.system(size: 12, weight: .medium))
                .foregroundColor(.white.opacity(0.6))
        }
        .padding(16)
        .background(Color.white.opacity(0.04))
        .cornerRadius(16)
        .overlay(
            RoundedRectangle(cornerRadius: 16)
                .stroke(Color.white.opacity(0.05), lineWidth: 1)
        )
    }
}
