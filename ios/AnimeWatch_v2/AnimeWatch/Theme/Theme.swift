import SwiftUI

enum Theme {
    static let background = Color.black
    static let primaryText = Color.white
    static let accent = Color(red: 0.898, green: 0.035, blue: 0.078) // #E50914

    static func titleFont(size: CGFloat) -> Font {
        .system(size: size, weight: .bold, design: .default)
    }

    static func bodyFont(size: CGFloat) -> Font {
        .system(size: size, weight: .regular, design: .default)
    }
}
