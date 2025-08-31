
window.SummaryGenerator = {
  apiKey: "AIzaSyBkta5JK1AO7SYEvGCEOx3yyzN-87D7OeU", // ⚠ don't expose this in production

  async generateSummary(text, length = "medium") {
    try {
      // Show a fake delay for UX (optional)
      await this.delay(1000);

      const prompt = `
Summarize the following text in a ${length} length.
Also extract ${length === "short" ? 3 : length === "long" ? 7 : 5} key points.

Text:
${text}
`;

      const response = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=" +
          this.apiKey,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            contents: [
              {
                parts: [{ text: prompt }],
              },
            ],
          }),
        }
      );

      const data = await response.json();
      console.log("Gemini response:", data);

      if (!data.candidates || !data.candidates[0].content.parts[0].text) {
        throw new Error("No summary generated");
      }

      const output = data.candidates[0].content.parts[0].text;

      // crude split: summary = first paragraph, rest = key points
      const lines = output.split("\n").filter((l) => l.trim());
      const summary = lines.shift();
      const keyPoints = lines.map((l) => l.replace(/^[-•]\s/, ""));

      return {
        summary: summary || "No summary.",
        keyPoints: keyPoints.length ? keyPoints : ["No key points found."],
      };
    } catch (error) {
      console.error("Summary generation error:", error);
      throw new Error("Failed to generate summary. Please try again.");
    }
  },

  delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  },
};