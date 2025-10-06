export const getTypeIcon = (type: string) => {
    switch (type) {
      case "PENDING":
        return "📦";
      case "APPROVED":
        return "✅";
      case "REJECTED":
        return "❌";
      case "UPDATE":
        return "📊";
      case "NOTIFICATION":
        return "🔧";
      default:
        return "📋";
    }
  };