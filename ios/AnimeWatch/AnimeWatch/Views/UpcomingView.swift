import SwiftUI

struct UpcomingView: View {
    private let scheduleSections: [(String, [Anime])] = [
        ("Today", Array(AnimeMockData.items.prefix(2))),
        ("Tomorrow", Array(AnimeMockData.items.suffix(2))),
        ("Next Thursday", Array(AnimeMockData.items.shuffled()))
    ]

    var body: some View {
        NavigationStack {
            ScrollView(.vertical, showsIndicators: false) {
                VStack(spacing: 24) {
                    HStack {
                        Text("Upcoming")
                            .font(Theme.titleFont(size: 22))
                            .foregroundColor(.white)
                        Spacer()
                    }
                    .padding(.horizontal, 24)

                    ForEach(scheduleSections.indices, id: \.self) { index in
                        let section = scheduleSections[index]
                        ScheduleSection(title: section.0, items: section.1)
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

private struct ScheduleSection: View {
    let title: String
    let items: [Anime]

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text(title)
                .font(Theme.titleFont(size: 20))
                .foregroundColor(.white)
                .padding(.horizontal, 24)

            ForEach(items) { anime in
                NavigationLink {
                    AnimeDetailView(anime: anime)
                } label: {
                    UpcomingRow(anime: anime)
                }
                .buttonStyle(.plain)
                .padding(.horizontal, 24)
            }
        }
    }
}

private struct UpcomingRow: View {
    let anime: Anime

    var body: some View {
        HStack(spacing: 14) {
            AnimePosterCard(anime: anime, size: CGSize(width: 70, height: 96))

            VStack(alignment: .leading, spacing: 6) {
                Text(anime.title)
                    .font(Theme.titleFont(size: 16))
                    .foregroundColor(.white)

                Text("Episode \(anime.nextEpisodeNumber) \(CountdownFormatter.timeRemaining(until: anime.nextEpisodeDate))")
                    .font(Theme.bodyFont(size: 12))
                    .foregroundColor(Theme.accent)
            }

            Spacer()
        }
        .padding(.vertical, 6)
    }
}
