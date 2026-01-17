import SwiftUI

struct AnimeDetailView: View {
    let anime: Anime

    @State private var reminders: Set<ReminderOption> = []
    @State private var showSynopsis = false

    var body: some View {
        ScrollView(.vertical, showsIndicators: false) {
            VStack(spacing: 20) {
                HeroPosterView(anime: anime)
                    .frame(height: UIScreen.main.bounds.height * 0.68)

                VStack(alignment: .leading, spacing: 14) {
                    Text(anime.title)
                        .font(Theme.titleFont(size: 28))
                        .foregroundColor(Theme.primaryText)

                    Text("\(anime.status) · Episode \(anime.nextEpisodeNumber) in \(CountdownFormatter.timeRemaining(until: anime.nextEpisodeDate))")
                        .font(Theme.bodyFont(size: 14))
                        .foregroundColor(Theme.accent)

                    Text(anime.synopsis)
                        .font(Theme.bodyFont(size: 15))
                        .foregroundColor(.white.opacity(0.85))
                        .opacity(showSynopsis ? 1 : 0)
                        .offset(y: showSynopsis ? 0 : 6)
                        .animation(.easeInOut(duration: 0.5), value: showSynopsis)

                    PlatformRow(platforms: anime.platforms)

                    ReminderSelector(selected: $reminders)
                }
                .padding(.horizontal, 24)
                .padding(.bottom, 120)
            }
        }
        .background(Theme.background)
        .ignoresSafeArea()
        .onAppear {
            showSynopsis = true
        }
    }
}

enum ReminderOption: String, CaseIterable, Hashable, Identifiable {
    case threeDays
    case twoDays
    case oneDay
    case releaseDay
    case daily

    var id: String { rawValue }

    var title: String {
        switch self {
        case .threeDays: return "Notify me 3 days before"
        case .twoDays: return "2 days before"
        case .oneDay: return "1 day before"
        case .releaseDay: return "Release day"
        case .daily: return "Daily until release"
        }
    }
}

private struct PlatformRow: View {
    let platforms: [StreamingPlatform]

    var body: some View {
        HStack(spacing: 18) {
            ForEach(platforms) { platform in
                Image(systemName: platform.icon)
                    .font(.system(size: 18, weight: .regular))
                    .foregroundColor(.white.opacity(0.85))
                    .frame(width: 36, height: 36)
                    .background(Color.white.opacity(0.06))
                    .clipShape(Circle())
            }
        }
        .padding(.vertical, 6)
    }
}

private struct ReminderSelector: View {
    @Binding var selected: Set<ReminderOption>

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("Reminders")
                .font(Theme.titleFont(size: 18))
                .foregroundColor(Theme.primaryText)

            ForEach(ReminderOption.allCases) { option in
                ReminderToggleRow(option: option, isOn: selected.contains(option)) {
                    toggle(option)
                }
            }
        }
        .padding(.top, 6)
    }

    private func toggle(_ option: ReminderOption) {
        if selected.contains(option) {
            selected.remove(option)
        } else {
            selected.insert(option)
        }
        Haptics.soft()
    }
}

private struct ReminderToggleRow: View {
    let option: ReminderOption
    let isOn: Bool
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            HStack {
                Text(option.title)
                    .font(Theme.bodyFont(size: 15))
                    .foregroundColor(isOn ? .white : .white.opacity(0.7))

                Spacer()

                Circle()
                    .fill(isOn ? Theme.accent : Color.white.opacity(0.15))
                    .frame(width: 24, height: 24)
                    .overlay(
                        Circle()
                            .stroke(Color.white.opacity(isOn ? 0 : 0.3), lineWidth: 1)
                    )
                    .animation(.spring(response: 0.4, dampingFraction: 0.8), value: isOn)
            }
            .padding(.vertical, 6)
        }
        .buttonStyle(.plain)
    }
}
