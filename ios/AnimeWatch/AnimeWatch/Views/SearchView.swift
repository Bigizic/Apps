import SwiftUI

struct SearchView: View {
    @State private var query = ""

    var body: some View {
        NavigationStack {
            VStack(spacing: 20) {
                HStack {
                    Text("Search")
                        .font(Theme.titleFont(size: 22))
                        .foregroundColor(.white)
                    Spacer()
                }
                .padding(.horizontal, 24)
                .padding(.top, 10)

                HStack {
                    Image(systemName: "magnifyingglass")
                        .foregroundColor(.white.opacity(0.7))
                    TextField("Search anime, studios, genres", text: $query)
                        .foregroundColor(.white)
                        .textInputAutocapitalization(.never)
                        .autocorrectionDisabled()
                }
                .padding(.horizontal, 16)
                .padding(.vertical, 12)
                .background(Color.white.opacity(0.06))
                .cornerRadius(12)
                .padding(.horizontal, 24)

                ScrollView(.vertical, showsIndicators: false) {
                    LazyVStack(spacing: 16) {
                        ForEach(AnimeMockData.items) { anime in
                            NavigationLink {
                                AnimeDetailView(anime: anime)
                            } label: {
                                SearchResultRow(anime: anime)
                            }
                            .buttonStyle(.plain)
                        }
                    }
                    .padding(.horizontal, 24)
                    .padding(.bottom, 110)
                }
            }
            .background(Theme.background)
            .navigationBarHidden(true)
        }
    }
}

private struct SearchResultRow: View {
    let anime: Anime

    var body: some View {
        HStack(spacing: 14) {
            AnimePosterCard(anime: anime, size: CGSize(width: 80, height: 110))

            VStack(alignment: .leading, spacing: 6) {
                Text(anime.title)
                    .font(Theme.titleFont(size: 16))
                    .foregroundColor(.white)

                Text(anime.studio)
                    .font(Theme.bodyFont(size: 12))
                    .foregroundColor(.white.opacity(0.7))

                Text(anime.genres.joined(separator: " · "))
                    .font(.system(size: 11, weight: .medium))
                    .foregroundColor(.white.opacity(0.5))
                    .lineLimit(1)
            }

            Spacer()
        }
    }
}
