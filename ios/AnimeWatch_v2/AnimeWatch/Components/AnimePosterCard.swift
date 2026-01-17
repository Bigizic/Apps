import SwiftUI

struct AnimePosterCard: View {
    let anime: Anime
    let size: CGSize

    @State private var isPressed = false

    var body: some View {
        ZStack {
            AsyncImage(url: anime.posterURL) { image in
                image
                    .resizable()
                    .scaledToFill()
            } placeholder: {
                Color.gray.opacity(0.2)
            }
            .frame(width: size.width, height: size.height)
            .clipped()
        }
        .cornerRadius(10)
        .overlay(
            RoundedRectangle(cornerRadius: 10)
                .stroke(Color.white.opacity(0.05), lineWidth: 1)
        )
        .shadow(color: Color.black.opacity(isPressed ? 0.4 : 0.2), radius: 16, x: 0, y: 8)
        .scaleEffect(isPressed ? 1.04 : 1.0)
        .brightness(isPressed ? 0.06 : 0)
        .animation(.spring(response: 0.4, dampingFraction: 0.75), value: isPressed)
        .onTapGesture {
            isPressed = true
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.12) {
                isPressed = false
            }
        }
    }
}
