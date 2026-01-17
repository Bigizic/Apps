import SwiftUI

struct HeroPosterView: View {
    let anime: Anime

    var body: some View {
        GeometryReader { proxy in
            let minY = proxy.frame(in: .global).minY
            let height = max(proxy.size.height + minY, proxy.size.height)

            ZStack(alignment: .bottomLeading) {
                AsyncImage(url: anime.posterURL) { image in
                    image
                        .resizable()
                        .scaledToFill()
                } placeholder: {
                    Color.gray.opacity(0.3)
                }
                .frame(width: proxy.size.width, height: height)
                .clipped()
                .offset(y: minY < 0 ? -minY : 0)
                .scaleEffect(minY > 0 ? 1 + minY / 600 : 1)

                LinearGradient(
                    gradient: Gradient(colors: [Color.black.opacity(0.4), Color.clear, Color.black.opacity(0.92)]),
                    startPoint: .top,
                    endPoint: .bottom
                )

                VStack(alignment: .leading, spacing: 8) {
                    Text(anime.title)
                        .font(Theme.titleFont(size: 32))
                        .foregroundColor(Theme.primaryText)
                        .shadow(color: .black.opacity(0.7), radius: 12, x: 0, y: 8)

                    Text("Episode \(anime.nextEpisodeNumber) drops \(CountdownFormatter.timeRemaining(until: anime.nextEpisodeDate))")
                        .font(Theme.bodyFont(size: 15))
                        .foregroundColor(Theme.accent)
                }
                .padding(.horizontal, 24)
                .padding(.bottom, 32)
            }
            .frame(height: height)
        }
    }
}
