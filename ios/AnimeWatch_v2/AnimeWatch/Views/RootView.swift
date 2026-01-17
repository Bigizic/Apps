import SwiftUI

struct RootView: View {
    @State private var selectedTab: TabItem = .home

    var body: some View {
        ZStack(alignment: .bottom) {
            Group {
                switch selectedTab {
                case .home:
                    HomeView()
                case .search:
                    SearchView()
                case .upcoming:
                    UpcomingView()
                case .notifications:
                    NotificationsView()
                }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            .background(Color.black.ignoresSafeArea())

            CustomTabBar(selectedTab: $selectedTab)
        }
        .preferredColorScheme(.dark)
    }
}

enum TabItem: CaseIterable {
    case home
    case search
    case upcoming
    case notifications

    var systemImage: String {
        switch self {
        case .home:
            return "house"
        case .search:
            return "magnifyingglass"
        case .upcoming:
            return "calendar"
        case .notifications:
            return "bell"
        }
    }
}
