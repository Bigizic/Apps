import SwiftUI

struct CustomTabBar: View {
    @Binding var selectedTab: TabItem

    var body: some View {
        HStack(spacing: 34) {
            ForEach(TabItem.allCases, id: \.self) { tab in
                Button {
                    withAnimation(.easeInOut(duration: 0.2)) {
                        selectedTab = tab
                    }
                } label: {
                    VStack(spacing: 6) {
                        Image(systemName: tab.systemImage)
                            .font(.system(size: 20, weight: .light))
                            .foregroundColor(.white.opacity(selectedTab == tab ? 0.95 : 0.6))

                        Capsule()
                            .fill(Color.white)
                            .frame(width: 14, height: 2)
                            .opacity(selectedTab == tab ? 1 : 0)
                            .animation(.easeInOut(duration: 0.2), value: selectedTab)
                    }
                }
                .buttonStyle(.plain)
            }
        }
        .padding(.horizontal, 28)
        .padding(.top, 12)
        .padding(.bottom, 26)
        .frame(maxWidth: .infinity)
        .background(
            Color.black
                .opacity(0.98)
                .ignoresSafeArea()
        )
    }
}
