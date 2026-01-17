import Foundation

enum CountdownFormatter {
    static func timeRemaining(until date: Date) -> String {
        let interval = max(0, date.timeIntervalSinceNow)
        let days = Int(interval) / 86_400
        let hours = (Int(interval) % 86_400) / 3_600

        if days > 0 {
            return days == 1 ? "in 1 day" : "in \(days) days"
        }

        if hours > 0 {
            return hours == 1 ? "in 1 hour" : "in \(hours) hours"
        }

        return "soon"
    }
}
