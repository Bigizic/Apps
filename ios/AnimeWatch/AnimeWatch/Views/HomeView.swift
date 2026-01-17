import SwiftUI

struct HomeView: View {
    private let heroAnime = AnimeMockData.items.first!
    private let sections: [(title: String, items: [Anime])] = [
        ("Airing This Week", Array(AnimeMockData.items.prefix(4))),
        ("Dropping Tomorrow", Array(AnimeMockData.items.suffix(3))),
        ("Next Thursday", Array(AnimeMockData.items.prefix(3))),
        ("Popular Anime", Array(AnimeMockData.items.shuffled())),
        ("Chinese Anime (Donghua)", Array(AnimeMockData.items.shuffled())),
        ("New Seasons", Array(AnimeMockData.items.shuffled()))
    ]

    var body: some View {
        NavigationStack {
            ScrollView(.vertical, showsIndicators: false) {
                VStack(spacing: 28) {
                    HeroPosterView(anime: heroAnime)
                        .frame(height: UIScreen.main.bounds.height * 0.7)

                    ForEach(sections.indices, id: \.self) { index in
                        let section = sections[index]
                        HomeSectionView(title: section.title, items: section.items, index: index)
                    }
                }
                .padding(.bottom, 110)
            }
            .background(Theme.background)
            .ignoresSafeArea()
            .navigationBarHidden(true)
        }
    }
}

private struct HomeSectionView: View {
    let title: String
    let items: [Anime]
    let index: Int
    @State private var isVisible = false

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            Text(title)
                .font(Theme.titleFont(size: 20))
                .foregroundColor(Theme.primaryText)
                .padding(.horizontal, 24)

            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 14) {
                    ForEach(items) { anime in
                        NavigationLink {
                            AnimeDetailView(anime: anime)
                        } label: {
                            AnimePosterCard(anime: anime, size: CGSize(width: 140, height: 200))
                        }
                        .buttonStyle(.plain)
                    }
                }
                .padding(.horizontal, 24)
            }
        }
        .opacity(isVisible ? 1 : 0)
        .offset(y: isVisible ? 0 : 18)
        .onAppear {
            withAnimation(.spring(response: 0.6, dampingFraction: 0.9).delay(Double(index) * 0.05)) {
                isVisible = true
            }
        }
    }
}
