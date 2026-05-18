import { UIMessage } from 'ai'

// Simulated AI responses for demo purposes
const aiResponses = [
  "Merhaba! Bugun sana nasil yardimci olabilirim? Ben Meyra'nin ozel asistaniyim ve seninle sohbet etmek icin buradayim!",
  "Cok guzel bir soru! 6 Ocak 2027'ye ozel bir geri sayim yapiyoruz. Bu gun Meyra icin cok ozel!",
  "Seni dinliyorum, anlat bakalim. Her zaman yanindayim!",
  "Ilham verici bir sey mi? Iste sana bir soz: 'Hayatta en buyuk basari, dustukten sonra tekrar ayaga kalkmaktir.' - Nelson Mandela",
  "Hmm, dusuneyim... Bir zamanlar kucuk bir yildiz varmis, gokyuzunde tek basina parliyormus. Ama bir gun fark etmis ki, etrafinda milyarlarca yildiz var ve hepsi birlikte evrenin en guzel isigini olusturuyormus. Moral: Hic bir zaman yalniz degilsin!",
  "Tabii saka yaparim! Neden bilgisayar doktora gitti? Cunku virus kapmisti! Simdi gulme sirasi sende!",
  "Guzel bir soz istiyorsun, al sana: 'Gulumsemek, kalbin cicek acmasidir.' Bu soz benden sana armagan!",
  "Bugun kendini nasil hissediyorsun? Umarim her sey yolundadir. Yoksa konusmak istersen buradayim!",
  "Meyra cok sansli, senin gibi birileri onun icin bu kadar ozen gosteriyor. Bu cok degerli!",
  "Hayatta kucuk seylerin tadini cikarmak lazim. Bir fincan kahve, guzel bir sarki, sevdiklerinle gecirilen zaman... Bunlar hayati guzel kilan seyler!",
]

function getAIResponse(userMessage: string): string {
  const lowerMessage = userMessage.toLowerCase()
  
  if (lowerMessage.includes("merhaba") || lowerMessage.includes("selam")) {
    return "Merhaba! Hos geldin! Ben Meyra'nin ozel yapay zeka asistaniyim. Bugun sana nasil yardimci olabilirim?"
  }
  
  if (lowerMessage.includes("nasil") && lowerMessage.includes("hissed")) {
    return "Tesekkur ederim sordugum icin! Ben bir yapay zeka olsam da, seninle sohbet etmek beni mutlu ediyor! Sen nasilsin, anlat bakalim?"
  }
  
  if (lowerMessage.includes("6 ocak") || lowerMessage.includes("geri sayim") || lowerMessage.includes("kaldi")) {
    const targetDate = new Date(2027, 0, 6)
    const now = new Date()
    const diff = targetDate.getTime() - now.getTime()
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    return `6 Ocak 2027'ye tam ${days} gun kaldi! Bu ozel gun icin sabirdizlaniyorum. Meyra'nin gunu icin harika planlar yapabilirsin!`
  }
  
  if (lowerMessage.includes("ilham") || lowerMessage.includes("motivasyon")) {
    return "Iste sana ilham verici bir soz: 'Basarinin sirri, baslamaktir.' Harekete gec, gerisi gelir! Her buyuk yolculuk tek bir adimla baslar."
  }
  
  if (lowerMessage.includes("hikaye") || lowerMessage.includes("anlat")) {
    return "Bir zamanlar, uzak bir ulkede kucuk bir kelebek varmis. Herkes ona 'Sen cok kucuksun, hic bir sey yapamazsin' demis. Ama o kelebek, kanatlarini acip ucmus ve butun dunyayi gezmis. Sonunda en yuksek daga konmus ve demis ki: 'Boyut degil, cesaret onemli!' Moral: Kendi gucune inan!"
  }
  
  if (lowerMessage.includes("saka") || lowerMessage.includes("guldir") || lowerMessage.includes("komik")) {
    const jokes = [
      "Neden matematik kitabi uzgundu? Cunku cok fazla problemi vardi!",
      "Bir atom diger atoma 'Elektronu kaybettim!' dedi. Digeri sordu: 'Emin misin?' Atom cevapladi: 'Evet, pozitifim!'",
      "Neden bilgisayarlar sogukkanldir? Cunku cok fazla fanlari var!",
      "Iki dil konusan kisiye ne denir? Bilingual. Bir dil konusana? Turk!",
    ]
    return jokes[Math.floor(Math.random() * jokes.length)] + " Umarim guldurebildim!"
  }
  
  if (lowerMessage.includes("soz") || lowerMessage.includes("guzel") && lowerMessage.includes("soyle")) {
    const quotes = [
      "'Hayat, bisiklet surmek gibidir. Dengeni korumak icin hareket etmeye devam etmelisin.' - Albert Einstein",
      "'Basarinin sirri, herkesten farkli dusunmektir.' - Steve Jobs", 
      "'Dun tarihtir, yarin bir gizemdir, bugun bir hediyedir.' - Bil Keane",
      "'Gulumsemek en guzel aksesardir.' - Bilinmeyen",
    ]
    return quotes[Math.floor(Math.random() * quotes.length)]
  }
  
  if (lowerMessage.includes("tesekkur") || lowerMessage.includes("sagol")) {
    return "Rica ederim! Seninle sohbet etmek benim icin de cok keyifli. Baska bir sey sormak istersen her zaman buradayim!"
  }
  
  if (lowerMessage.includes("hosca") || lowerMessage.includes("gorus") || lowerMessage.includes("bye")) {
    return "Hoscakal! Tekrar gorusmek uzere! Kendine iyi bak ve unutma, 6 Ocak icin geri sayim devam ediyor!"
  }
  
  // Default random response
  return aiResponses[Math.floor(Math.random() * aiResponses.length)]
}

export async function POST(req: Request) {
  try {
    const { messages }: { messages: UIMessage[] } = await req.json()
    
    // Get the last user message
    const lastUserMessage = messages
      .filter(m => m.role === 'user')
      .pop()
    
    const userText = lastUserMessage?.parts
      ?.filter((p): p is { type: 'text'; text: string } => p.type === 'text')
      .map(p => p.text)
      .join('') || ''
    
    // Get AI response
    const aiResponse = getAIResponse(userText)
    
    // Simulate typing delay (500ms - 1500ms)
    await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 1000))
    
    // Create a streaming response
    const encoder = new TextEncoder()
    const stream = new ReadableStream({
      async start(controller) {
        // Send the response character by character for streaming effect
        const words = aiResponse.split(' ')
        
        for (let i = 0; i < words.length; i++) {
          const word = words[i] + (i < words.length - 1 ? ' ' : '')
          const chunk = {
            type: 'text-delta',
            delta: word,
          }
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(chunk)}\n\n`))
          
          // Small delay between words for natural effect
          await new Promise(resolve => setTimeout(resolve, 30 + Math.random() * 50))
        }
        
        // Send finish message
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'finish', finishReason: 'stop' })}\n\n`))
        controller.enqueue(encoder.encode('data: [DONE]\n\n'))
        controller.close()
      }
    })
    
    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    })
  } catch (error) {
    console.error('Chat API error:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}
