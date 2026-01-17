import Foundation

struct Anime: Identifiable, Hashable {
    let id = UUID()
    let title: String
    let synopsis: String
    let studio: String
    let genres: [String]
    let episodeCount: Int
    let nextEpisodeNumber: Int
    let nextEpisodeDate: Date
    let status: String
    let posterURL: URL?
    let platforms: [StreamingPlatform]
}

struct StreamingPlatform: Identifiable, Hashable {
    let id = UUID()
    let name: String
    let icon: String
}

enum AnimeMockData {
    static let platforms: [StreamingPlatform] = [
        StreamingPlatform(name: "Netflix", icon: "tv"),
        StreamingPlatform(name: "Crunchyroll", icon: "play.rectangle"),
        StreamingPlatform(name: "Bilibili", icon: "sparkles.tv"),
        StreamingPlatform(name: "Prime Video", icon: "video")
    ]

    static let items: [Anime] = [
        Anime(
            title: "Starlight Requiem",
            synopsis: "A renegade pilot discovers an ancient city orbiting beyond the moon, awakening a quiet war across the stars.",
            studio: "Astra Works",
            genres: ["Sci-Fi", "Drama", "Adventure"],
            episodeCount: 12,
            nextEpisodeNumber: 8,
            nextEpisodeDate: Date().addingTimeInterval(60 * 60 * 24 * 2),
            status: "Currently Airing",
            posterURL: URL(string: "https://images.unsplash.com/photo-1525182008055-f88b95ff7980"),
            platforms: platforms
        ),
        Anime(
            title: "Crimson Tide Chronicle",
            synopsis: "A coastal town hides a generational secret as a prodigy swimmer learns the truth beneath the waves.",
            studio: "Tidepool Studio",
            genres: ["Mystery", "Slice of Life"],
            episodeCount: 24,
            nextEpisodeNumber: 11,
            nextEpisodeDate: Date().addingTimeInterval(60 * 60 * 24 * 1),
            status: "Currently Airing",
            posterURL: URL(string: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745"),
            platforms: platforms
        ),
        Anime(
            title: "Neon Lotus",
            synopsis: "An android monk and a street artist rewrite destiny inside a floating megacity.",
            studio: "Lotus Dream",
            genres: ["Cyberpunk", "Action"],
            episodeCount: 13,
            nextEpisodeNumber: 1,
            nextEpisodeDate: Date().addingTimeInterval(60 * 60 * 24 * 6),
            status: "Upcoming",
            posterURL: URL(string: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee"),
            platforms: platforms
        ),
        Anime(
            title: "Dragon River (Donghua)",
            synopsis: "A young heir to a river clan must master forbidden ink to protect the eastern provinces.",
            studio: "Inkstorm Animation",
            genres: ["Fantasy", "Martial Arts"],
            episodeCount: 18,
            nextEpisodeNumber: 4,
            nextEpisodeDate: Date().addingTimeInterval(60 * 60 * 24 * 3),
            status: "Currently Airing",
            posterURL: URL(string: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac"),
            platforms: platforms
        ),
        Anime(
            title: "Midnight Festival",
            synopsis: "A shy composer joins a nocturnal festival troupe and finds a family in the night.",
            studio: "Noir Line",
            genres: ["Music", "Drama"],
            episodeCount: 10,
            nextEpisodeNumber: 1,
            nextEpisodeDate: Date().addingTimeInterval(60 * 60 * 24 * 7),
            status: "Upcoming",
            posterURL: URL(string: "https://images.unsplash.com/photo-1519681393784-d120267933ba"),
            platforms: platforms
        )
    ]
}
