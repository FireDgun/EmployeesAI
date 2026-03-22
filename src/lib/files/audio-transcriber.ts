export interface TranscriptionResult {
  text: string;
  language: string;
  duration?: number;
}

export async function transcribeAudio(
  audioUrl: string,
  language: string = "he-IL"
): Promise<TranscriptionResult> {
  const apiKey = process.env.GOOGLE_CLOUD_API_KEY;
  if (!apiKey) {
    throw new Error("GOOGLE_CLOUD_API_KEY is not configured");
  }

  // Download audio file
  const response = await fetch(audioUrl);
  if (!response.ok) {
    throw new Error(`Failed to download audio: ${response.statusText}`);
  }

  const audioBuffer = await response.arrayBuffer();
  const audioBytes = Buffer.from(audioBuffer).toString("base64");

  // Call Google Cloud Speech-to-Text
  const sttResponse = await fetch(
    `https://speech.googleapis.com/v1/speech:recognize?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        config: {
          encoding: "LINEAR16",
          sampleRateHertz: 16000,
          languageCode: language,
          enableAutomaticPunctuation: true,
          model: "latest_long",
          useEnhanced: true,
        },
        audio: {
          content: audioBytes,
        },
      }),
    }
  );

  if (!sttResponse.ok) {
    const error = await sttResponse.text();
    throw new Error(`Speech-to-Text API error: ${error}`);
  }

  const sttData = await sttResponse.json();

  const transcription = (sttData.results || [])
    .map(
      (result: { alternatives?: { transcript?: string }[] }) =>
        result.alternatives?.[0]?.transcript || ""
    )
    .join(" ");

  return {
    text: transcription,
    language,
  };
}
