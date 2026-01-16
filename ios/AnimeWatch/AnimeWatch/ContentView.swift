//
//  ContentView.swift
//  AnimeWatch
//
//  Created by lex on 16/01/2026.
//

import SwiftUI

struct ContentView: View {
    @State private var selectedTab: Tab = .home

    var body: some View {
        ZStack {
            Color.black.ignoresSafeArea()
            VStack(spacing: 0) {
                // Main content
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

                // Custom minimal tab bar
                MinimalTabBar(selectedTab: $selectedTab)
                    .padding(.horizontal, 24)
                    .padding(.top, 8)
                    .padding(.bottom, 18)
                    .background(Color.black.opacity(0.92).ignoresSafeArea(edges: .bottom))
            }
        }
        .preferredColorScheme(.dark)
    }
}

enum Tab: Hashable {
    case home, search, upcoming, notifications

    var icon: String {
        switch self {
        case .home: return "house"
        case .search: return "magnifyingglass"
        case .upcoming: return "calendar"
        case .notifications: return "bell"
        }
    }
}

private struct MinimalTabBar: View {
    @Binding var selectedTab: Tab

    private let tabs: [Tab] = [.home, .search, .upcoming, .notifications]

    var body: some View {
        HStack(spacing: 36) {
            ForEach(tabs, id: \.self) { tab in
                Button {
                    withAnimation(.easeInOut(duration: 0.22)) {
                        selectedTab = tab
                        UIImpactFeedbackGenerator(style: .light).impactOccurred()
                    }
                } label: {
                    VStack(spacing: 6) {
                        Image(systemName: tab.icon)
                            .font(.system(size: 22, weight: .regular))
                            .foregroundStyle(.white)
                            .opacity(selectedTab == tab ? 1.0 : 0.7)
                            .scaleEffect(selectedTab == tab ? 1.05 : 1.0)
                            .animation(.spring(response: 0.5, dampingFraction: 0.9), value: selectedTab)
                        // Tiny underline for selected tab
                        Capsule()
                            .fill(selectedTab == tab ? Color.white : Color.clear)
                            .frame(height: 2)
                            .frame(width: selectedTab == tab ? 16 : 0)
                            .animation(.easeInOut(duration: 0.22), value: selectedTab)
                    }
                }
                .buttonStyle(.plain)
            }
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, 6)
        .background(.clear)
    }
}

// MARK: - Placeholder Screens

struct HomeView: View {
    @State private var parallax: CGFloat = 0
    @State private var appearCarousels = false

    var body: some View {
        ScrollView(showsIndicators: false) {
            VStack(spacing: 28) {
                // Hero Poster (~70% of screen height)
                GeometryReader { geo in
                    let minY = geo.frame(in: .global).minY
                    let height = max(geo.size.height + max(0, -minY), geo.size.height)

                    ZStack(alignment: .bottomLeading) {
                        Image("hero_poster_placeholder")
                            .resizable()
                            .scaledToFill()
                            .frame(width: geo.size.width, height: height)
                            .clipped()
                            .brightness(0.02)
                            .scaleEffect(1 + max(0, -minY)/800) // gentle scale-up on pull
                            .animation(.easeOut(duration: 0.35), value: minY)

                        // Cinematic gradient overlay
                        LinearGradient(colors: [Color.black.opacity(0.0), Color.black.opacity(0.85)], startPoint: .center, endPoint: .bottom)
                            .frame(height: height)

                        // Title + countdown
                        VStack(alignment: .leading, spacing: 8) {
                            Text("Legend of Dawn")
                                .font(.system(size: 34, weight: .bold, design: .rounded))
                                .foregroundStyle(.white)
                                .shadow(radius: 8)

                            Text("Episode 8 drops in 2 days")
                                .font(.system(size: 16, weight: .semibold))
                                .foregroundStyle(Color(red: 0xE5/255, green: 0x09/255, blue: 0x14/255))
                                .opacity(0.95)
                        }
                        .padding(.horizontal, 20)
                        .padding(.bottom, 24)
                    }
                    .frame(height: UIScreen.main.bounds.height * 0.7)
                    .offset(y: minY > 0 ? -minY/2 : 0) // subtle parallax
                }
                .frame(height: UIScreen.main.bounds.height * 0.7)

                // Carousels placeholder with staggered appearance
                VStack(alignment: .leading, spacing: 24) {
                    CarouselSection(title: "Airing This Week")
                    CarouselSection(title: "Dropping Tomorrow")
                    CarouselSection(title: "Next Thursday")
                    CarouselSection(title: "Popular Anime")
                    CarouselSection(title: "Chinese Anime (Donghua)")
                    CarouselSection(title: "New Seasons")
                }
                .padding(.horizontal, 16)
                .opacity(appearCarousels ? 1 : 0)
                .offset(y: appearCarousels ? 0 : 12)
                .animation(.spring(response: 0.7, dampingFraction: 0.85), value: appearCarousels)
            }
        }
        .background(Color.black)
        .onAppear { appearCarousels = true }
    }
}

private struct CarouselSection: View {
    let title: String

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text(title)
                .font(.system(size: 22, weight: .bold))
                .foregroundStyle(.white)
                .padding(.horizontal, 4)

            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 12) {
                    ForEach(0..<12) { idx in
                        AnimePosterCard()
                            .onTapGesture {
                                UIImpactFeedbackGenerator(style: .soft).impactOccurred()
                            }
                    }
                }
                .padding(.horizontal, 4)
            }
        }
    }
}

private struct AnimePosterCard: View {
    @State private var pressed = false

    var body: some View {
        let corner: CGFloat = 10
        Image("poster_placeholder")
            .resizable()
            .scaledToFill()
            .frame(width: 120, height: 180)
            .clipped()
            .cornerRadius(corner)
            .overlay(
                RoundedRectangle(cornerRadius: corner)
                    .stroke(Color.white.opacity(0.06), lineWidth: 1)
            )
            .shadow(color: .black.opacity(0.6), radius: pressed ? 16 : 8, x: 0, y: pressed ? 10 : 6)
            .brightness(pressed ? 0.08 : 0)
            .scaleEffect(pressed ? 1.04 : 1.0)
            .animation(.spring(response: 0.5, dampingFraction: 0.85), value: pressed)
            .gesture(
                DragGesture(minimumDistance: 0)
                    .onChanged { _ in if !pressed { pressed = true } }
                    .onEnded { _ in pressed = false }
            )
    }
}

struct SearchView: View {
    var body: some View {
        ZStack { Color.black.ignoresSafeArea() }
            .overlay(
                Text("Search")
                    .font(.system(size: 24, weight: .bold))
                    .foregroundStyle(.white)
            )
    }
}

struct UpcomingView: View {
    var body: some View {
        ZStack { Color.black.ignoresSafeArea() }
            .overlay(
                Text("Upcoming")
                    .font(.system(size: 24, weight: .bold))
                    .foregroundStyle(.white)
            )
    }
}

struct NotificationsView: View {
    var body: some View {
        ZStack { Color.black.ignoresSafeArea() }
            .overlay(
                Text("Notifications")
                    .font(.system(size: 24, weight: .bold))
                    .foregroundStyle(.white)
            )
    }
}

#Preview {
    ContentView()
}
