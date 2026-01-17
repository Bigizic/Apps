import SwiftUI

struct CustomTabBar: View {
    @Binding var selectedTab: TabItem

    var body: some View {
        HStack(spacing: 32) {
            ForEach(TabItem.allCases, id: \.self) { tab in
                Button {
                    withAnimation(.easeInOut(duration: 0.2)) {
                        selectedTab = tab
                    }
                } label: {
                    VStack(spacing: 6) {
                        Image(systemName: tab.systemImage)
                            .font(.system(size: 20, weight: .regular))
                            .foregroundColor(.white)

                        Capsule()
                            .fill(Color.white)
                            .frame(width: 12, height: 2)
                            .opacity(selectedTab == tab ? 1 : 0)
                            .animation(.easeInOut(duration: 0.18), value: selectedTab)
                    }
                }
                .buttonStyle(.plain)
            }
        }
        .padding(.horizontal, 28)
        .padding(.top, 14)
        .padding(.bottom, 28)
        .frame(maxWidth: .infinity)
        .background(
            Color.black
                .opacity(0.95)
                .ignoresSafeArea()
        )
    }
}
