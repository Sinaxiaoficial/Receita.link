'use strict';

// ========================================================================
// Catálogo de Idiomas, Países e Sistemas de Medidas Culinárias
// ========================================================================

const LOCALES = {
  'pt-BR': {
    code: 'pt-BR',
    languageName: 'Brazilian Portuguese (Português do Brasil)',
    country: 'Brazil',
    measurementSystem: 'metric_br',
    unitLabel: 'g, ml, xícaras, °C',
    tempUnit: '°C',
    toTaste: 'A gosto',
    unspecifiedQty: 'Quantidade não especificada',
    defaultTitle: 'Receita',
    unitInstructions:
      'Use Brazilian culinary conventions and the metric system: grams (g), kilograms (kg), milliliters (ml), liters (L), and Celsius (°C). Standard Brazilian kitchen measures like "xícara (chá)" (240 ml), "colher (sopa)" (15 ml), and "colher (chá)" (5 ml) are natural and welcome; whenever the video gives foreign units (oz, lb, fl oz, sticks of butter, °F), ALWAYS convert them accurately to Brazilian metric units (g, ml, °C).',
    exampleIngredients: '"4 ovos", "120 ml (1/2 xícara) de óleo", "450 g de polvilho doce", "1 colher (sopa) de fermento"',
    errors: {
      INVALID_INPUT: 'Por favor, informe um link do TikTok.',
      INVALID_URL: 'Por favor, insira um link válido do TikTok (ex: https://www.tiktok.com/@user/video/...).',
      DOWNLOAD_BLOCKED: 'O TikTok está bloqueando downloads temporariamente. Tente novamente em alguns minutos.',
      DOWNLOAD_FAILED: 'Não foi possível baixar o vídeo do TikTok. Verifique se o link é válido e se o vídeo é público.',
      MULTIPLE_RECIPES: 'Este vídeo parece conter múltiplas receitas. Tente com um vídeo que contenha uma única receita.',
      NO_RECIPE: 'O vídeo não contém uma receita clara com ingredientes e modo de preparo. Verifique se o vídeo é de uma receita culinária.',
      DAILY_LIMIT_REACHED: 'Você atingiu o limite gratuito de 3 receitas por dia. Volte amanhã ou adquira um pacote de receitas para continuar.',
      AI_DAILY_LIMIT: 'O limite de uso da IA foi atingido. Tente novamente mais tarde.',
      TIMEOUT: 'O processamento excedeu o tempo limite. Tente com um vídeo mais curto ou tente novamente.',
      AI_TRUNCATED: 'A receita gerada foi muito longa e foi cortada. Tente novamente.',
      AI_OVERLOADED: 'O serviço de IA está temporariamente sobrecarregado. Aguarde alguns segundos e tente novamente.',
      SAFETY_BLOCKED: 'O conteúdo do vídeo foi bloqueado pelo filtro de segurança da IA. Tente com outro vídeo.',
      UPLOAD_FAILED: 'Não foi possível processar o vídeo. O arquivo pode ser muito grande.',
      INTERNAL_ERROR: 'Ocorreu um erro interno ao processar a receita. Tente novamente.'
    }
  },
  'pt-PT': {
    code: 'pt-PT',
    languageName: 'European Portuguese (Português de Portugal)',
    country: 'Portugal',
    measurementSystem: 'metric_eu',
    unitLabel: 'g, ml, °C',
    tempUnit: '°C',
    toTaste: 'A gosto',
    unspecifiedQty: 'Quantidade não especificada',
    defaultTitle: 'Receita',
    unitInstructions:
      'Use European Portuguese vocabulary (e.g., "chávena", "frigorífico", "açúcar em pó", "natas") and strict metric measurements: grams (g), kilograms (kg), milliliters (ml), liters (L), and Celsius (°C). Convert any US cups, oz, lb, sticks of butter, or °F accurately into grams (g), milliliters (ml), and °C.',
    exampleIngredients: '"4 ovos", "120 ml de óleo", "450 g de farinha", "1 colher de sopa de fermento"',
    errors: {
      INVALID_INPUT: 'Por favor, introduza um link do TikTok.',
      INVALID_URL: 'Por favor, introduza um link válido do TikTok.',
      DOWNLOAD_BLOCKED: 'O TikTok está a bloquear transferências temporariamente. Tente novamente dentro de alguns minutos.',
      DOWNLOAD_FAILED: 'Não foi possível transferir o vídeo do TikTok. Verifique se o link é válido e público.',
      MULTIPLE_RECIPES: 'Este vídeo parece conter várias receitas. Tente um vídeo com apenas uma receita.',
      NO_RECIPE: 'O vídeo não contém uma receita clara com ingredientes e preparação.',
      DAILY_LIMIT_REACHED: 'Atingiu o limite gratuito de 3 receitas por dia. Volte amanhã ou adquira um pacote de receitas.',
      AI_DAILY_LIMIT: 'O limite de utilização da IA foi atingido. Tente novamente mais tarde.',
      TIMEOUT: 'O processamento excedeu o tempo limite. Tente novamente.',
      AI_TRUNCATED: 'A receita gerada foi cortada por ser muito longa. Tente novamente.',
      AI_OVERLOADED: 'O serviço de IA está temporariamente sobrecarregado. Tente novamente em breve.',
      SAFETY_BLOCKED: 'O conteúdo foi bloqueado pelo filtro de segurança.',
      UPLOAD_FAILED: 'Não foi possível processar o vídeo.',
      INTERNAL_ERROR: 'Ocorreu um erro interno ao processar a receita. Tente novamente.'
    }
  },
  'en-US': {
    code: 'en-US',
    languageName: 'American English (US)',
    country: 'United States',
    measurementSystem: 'imperial_us',
    unitLabel: 'cups, tbsp, oz, °F',
    tempUnit: '°F',
    toTaste: 'To taste',
    unspecifiedQty: 'Quantity not specified',
    defaultTitle: 'Recipe',
    unitInstructions:
      'Use American English culinary terms (e.g., "all-purpose flour", "heavy cream", "scallions", "cilantro", "baking sheet") and US Customary measurements: cups, tablespoons (tbsp), teaspoons (tsp), ounces (oz), fluid ounces (fl oz), pounds (lb), and Fahrenheit (°F). Convert metric weights/volumes (g, ml, L) and Celsius (°C) into standard US kitchen units (e.g., 240 ml → 1 cup, 180°C → 350°F, 115 g butter → 1/2 cup / 1 stick butter; for baking precision you may include grams in parentheses when helpful).',
    exampleIngredients: '"4 large eggs", "1/2 cup vegetable oil", "1 lb (16 oz) chicken breast", "1 tbsp baking powder"',
    errors: {
      INVALID_INPUT: 'Please enter a TikTok link.',
      INVALID_URL: 'Please enter a valid TikTok link (e.g., https://www.tiktok.com/@user/video/...).',
      DOWNLOAD_BLOCKED: 'TikTok is temporarily blocking downloads. Please try again in a few minutes.',
      DOWNLOAD_FAILED: 'Could not download the TikTok video. Make sure the link is valid and the video is public.',
      MULTIPLE_RECIPES: 'This video appears to contain multiple recipes. Please try a video with a single recipe.',
      NO_RECIPE: 'No clear recipe with ingredients and instructions was found in this video.',
      DAILY_LIMIT_REACHED: 'You have reached the free limit of 3 recipes per day. Come back tomorrow or get a recipe pack to continue.',
      AI_DAILY_LIMIT: 'AI usage limit reached. Please try again later.',
      TIMEOUT: 'Processing timed out. Try a shorter video or try again.',
      AI_TRUNCATED: 'The generated recipe was too long and got cut off. Please try again.',
      AI_OVERLOADED: 'The AI service is temporarily busy. Please wait a few seconds and try again.',
      SAFETY_BLOCKED: 'This video was blocked by the AI safety filter. Please try another video.',
      UPLOAD_FAILED: 'Could not process the video file. It may be too large.',
      INTERNAL_ERROR: 'An internal error occurred while extracting the recipe. Please try again.'
    }
  },
  'en-GB': {
    code: 'en-GB',
    languageName: 'British English (UK)',
    country: 'United Kingdom',
    measurementSystem: 'metric_uk',
    unitLabel: 'g, ml, tbsp, °C',
    tempUnit: '°C',
    toTaste: 'To taste',
    unspecifiedQty: 'Quantity not specified',
    defaultTitle: 'Recipe',
    unitInstructions:
      'Use British English culinary terms (e.g., "plain flour", "double cream", "spring onions", "coriander", "aubergine", "courgette", "baking tray") and UK metric measurements: grams (g), kilograms (kg), milliliters (ml), liters (L), tbsp (15 ml), tsp (5 ml), and Celsius (°C). ALWAYS convert US cups, oz, lb, sticks of butter, and °F into exact metric grams (g), milliliters (ml), and °C.',
    exampleIngredients: '"4 eggs", "120 ml vegetable oil", "450 g plain flour", "1 tbsp baking powder"',
    errors: {
      INVALID_INPUT: 'Please enter a TikTok link.',
      INVALID_URL: 'Please enter a valid TikTok link (e.g., https://www.tiktok.com/@user/video/...).',
      DOWNLOAD_BLOCKED: 'TikTok is temporarily blocking downloads. Please try again in a few minutes.',
      DOWNLOAD_FAILED: 'Could not download the TikTok video. Make sure the link is valid and public.',
      MULTIPLE_RECIPES: 'This video appears to contain multiple recipes. Please try a single-recipe video.',
      NO_RECIPE: 'No clear recipe with ingredients and method was found in this video.',
      DAILY_LIMIT_REACHED: 'You have reached the free limit of 3 recipes per day. Come back tomorrow or unlock a recipe pack.',
      AI_DAILY_LIMIT: 'AI usage limit reached. Please try again later.',
      TIMEOUT: 'Processing timed out. Please try a shorter video or try again.',
      AI_TRUNCATED: 'The generated recipe was cut short. Please try again.',
      AI_OVERLOADED: 'The AI service is temporarily busy. Please try again shortly.',
      SAFETY_BLOCKED: 'This video was blocked by the AI safety filter.',
      UPLOAD_FAILED: 'Could not process the video file.',
      INTERNAL_ERROR: 'An internal error occurred while extracting the recipe. Please try again.'
    }
  },
  'es-ES': {
    code: 'es-ES',
    languageName: 'Spanish (Spain / Español de España)',
    country: 'Spain',
    measurementSystem: 'metric_eu',
    unitLabel: 'g, ml, °C',
    tempUnit: '°C',
    toTaste: 'Al gusto',
    unspecifiedQty: 'Cantidad no especificada',
    defaultTitle: 'Receta',
    unitInstructions:
      'Use Spain Spanish culinary vocabulary (e.g., "nata", "patata", "zumo", "horno") and strict metric units: grams (g), kilograms (kg), milliliters (ml), liters (L), and Celsius (°C). Convert cups, spoons (when measuring bulk ingredients like flour/sugar/butter), oz, lb, and °F accurately into grams (g), milliliters (ml), and °C.',
    exampleIngredients: '"4 huevos", "120 ml de aceite", "450 g de harina de trigo", "1 cucharada de levadura"',
    errors: {
      INVALID_INPUT: 'Por favor, introduce un enlace de TikTok.',
      INVALID_URL: 'Por favor, introduce un enlace válido de TikTok.',
      DOWNLOAD_BLOCKED: 'TikTok está bloqueando descargas temporalmente. Inténtalo de nuevo en unos minutos.',
      DOWNLOAD_FAILED: 'No se pudo descargar el vídeo de TikTok. Comprueba que el enlace sea válido y público.',
      MULTIPLE_RECIPES: 'Este vídeo contiene varias recetas. Prueba con un vídeo de una sola receta.',
      NO_RECIPE: 'No se encontró una receta clara con ingredientes y preparación en este vídeo.',
      DAILY_LIMIT_REACHED: 'Has alcanzado el límite gratuito de 3 recetas al día. Vuelve mañana o elige un paquete de recetas.',
      AI_DAILY_LIMIT: 'Se alcanzó el límite de uso de la IA. Inténtalo más tarde.',
      TIMEOUT: 'Se agotó el tiempo de procesamiento. Inténtalo de nuevo.',
      AI_TRUNCATED: 'La receta generada se cortó por ser demasiado larga. Inténtalo de nuevo.',
      AI_OVERLOADED: 'El servicio de IA está saturado temporalmente. Inténtalo en unos segundos.',
      SAFETY_BLOCKED: 'El contenido del vídeo fue bloqueado por el filtro de seguridad.',
      UPLOAD_FAILED: 'No se pudo procesar el archivo de vídeo.',
      INTERNAL_ERROR: 'Ocurrió un error interno al procesar la receta. Inténtalo de nuevo.'
    }
  },
  'es-MX': {
    code: 'es-MX',
    languageName: 'Latin American Spanish (Español Latinoamericano)',
    country: 'Mexico / Latin America',
    measurementSystem: 'metric_latam',
    unitLabel: 'g, ml, tazas, °C',
    tempUnit: '°C',
    toTaste: 'Al gusto',
    unspecifiedQty: 'Cantidad no especificada',
    defaultTitle: 'Receta',
    unitInstructions:
      'Use neutral Latin American / Mexican Spanish culinary vocabulary (e.g., "crema", "papa", "jugo", "mantequilla") and metric measurements: grams (g), kilograms (kg), milliliters (ml), liters (L), and Celsius (°C), alongside familiar kitchen units like "taza" (240 ml), "cucharada", and "cucharadita". Convert oz, lb, sticks of butter, and °F accurately into g, ml, and °C.',
    exampleIngredients: '"4 huevos", "1/2 taza (120 ml) de aceite", "450 g de harina", "1 cucharada de polvo para hornear"',
    errors: {
      INVALID_INPUT: 'Por favor, pega un enlace de TikTok.',
      INVALID_URL: 'Por favor, ingresa un enlace válido de TikTok.',
      DOWNLOAD_BLOCKED: 'TikTok está bloqueando descargas temporalmente. Intenta de nuevo en unos minutos.',
      DOWNLOAD_FAILED: 'No se pudo descargar el video de TikTok. Verifica que el enlace sea válido y público.',
      MULTIPLE_RECIPES: 'Este video parece tener varias recetas. Intenta con uno que tenga una sola receta.',
      NO_RECIPE: 'No se encontró una receta clara con ingredientes y preparación en este video.',
      DAILY_LIMIT_REACHED: 'Alcanzaste el límite gratis de 3 recetas por día. Vuelve mañana o adquiere un paquete de recetas.',
      AI_DAILY_LIMIT: 'Se alcanzó el límite de la IA. Intenta más tarde.',
      TIMEOUT: 'El procesamiento tardó demasiado. Intenta de nuevo.',
      AI_TRUNCATED: 'La receta fue muy larga y se cortó. Intenta de nuevo.',
      AI_OVERLOADED: 'El servicio de IA está ocupado temporalmente. Espera unos segundos e intenta de nuevo.',
      SAFETY_BLOCKED: 'El video fue bloqueado por el filtro de seguridad.',
      UPLOAD_FAILED: 'No se pudo procesar el video.',
      INTERNAL_ERROR: 'Ocurrió un error interno al procesar la receta. Intenta de nuevo.'
    }
  },
  'fr-FR': {
    code: 'fr-FR',
    languageName: 'French (Français)',
    country: 'France',
    measurementSystem: 'metric_eu',
    unitLabel: 'g, ml, cl, °C',
    tempUnit: '°C',
    toTaste: 'Selon votre goût',
    unspecifiedQty: 'Quantité non précisée',
    defaultTitle: 'Recette',
    unitInstructions:
      'Use natural French culinary terminology and strict French metric measurements: grams (g), kilograms (kg), milliliters (ml) or centiliters (cl), liters (L), and Celsius (°C). Prefer grams (g) and ml/cl over cups or spoons for main ingredients (spoons only for small quantities like spices/baking powder: "c. à soupe", "c. à café"). ALWAYS convert cups, oz, lb, sticks of butter, and °F into exact grams (g), ml/cl, and °C.',
    exampleIngredients: '"4 œufs", "120 ml d\'huile", "450 g de farine", "1 c. à soupe de levure chimique"',
    errors: {
      INVALID_INPUT: 'Veuillez coller un lien TikTok.',
      INVALID_URL: 'Veuillez saisir un lien TikTok valide.',
      DOWNLOAD_BLOCKED: 'TikTok bloque temporairement les téléchargements. Réessayez dans quelques minutes.',
      DOWNLOAD_FAILED: 'Impossible de télécharger la vidéo TikTok. Vérifiez que le lien est valide et public.',
      MULTIPLE_RECIPES: 'Cette vidéo contient plusieurs recettes. Essayez avec une vidéo ne contenant qu\'une seule recette.',
      NO_RECIPE: 'Aucune recette claire avec ingrédients et étapes n\'a été trouvée dans cette vidéo.',
      DAILY_LIMIT_REACHED: 'Vous avez atteint la limite gratuite de 3 recettes par jour. Revenez demain ou choisissez un pack.',
      AI_DAILY_LIMIT: 'Limite d\'utilisation de l\'IA atteinte. Réessayez plus tard.',
      TIMEOUT: 'Le traitement a expiré. Réessayez.',
      AI_TRUNCATED: 'La recette générée a été coupée. Veuillez réessayer.',
      AI_OVERLOADED: 'Le service d\'IA est temporairement surchargé. Réessayez dans quelques secondes.',
      SAFETY_BLOCKED: 'Cette vidéo a été bloquée par le filtre de sécurité.',
      UPLOAD_FAILED: 'Impossible de traiter la vidéo.',
      INTERNAL_ERROR: 'Une erreur interne s\'est produite. Veuillez réessayer.'
    }
  },
  'it-IT': {
    code: 'it-IT',
    languageName: 'Italian (Italiano)',
    country: 'Italy',
    measurementSystem: 'metric_eu',
    unitLabel: 'g, ml, °C',
    tempUnit: '°C',
    toTaste: 'Q.b.',
    unspecifiedQty: 'Quantità non specificata',
    defaultTitle: 'Ricetta',
    unitInstructions:
      'Use natural Italian culinary terminology (including "q.b." for "to taste") and strict metric measurements: grams (g), kilograms (kg), milliliters (ml), liters (L), and Celsius (°C). ALWAYS convert cups, tablespoons of flour/sugar/butter, oz, lb, and °F into exact grams (g), milliliters (ml), and °C.',
    exampleIngredients: '"4 uova", "120 ml di olio", "450 g di farina", "1 cucchiaio di lievito"',
    errors: {
      INVALID_INPUT: 'Inserisci un link di TikTok.',
      INVALID_URL: 'Inserisci un link TikTok valido.',
      DOWNLOAD_BLOCKED: 'TikTok sta temporaneamente bloccando i download. Riprova tra qualche minuto.',
      DOWNLOAD_FAILED: 'Impossibile scaricare il video TikTok. Verifica che il link sia valido e pubblico.',
      MULTIPLE_RECIPES: 'Questo video contiene più ricette. Prova con un video che contenga una sola ricetta.',
      NO_RECIPE: 'Nessuna ricetta chiara trovata in questo video.',
      DAILY_LIMIT_REACHED: 'Hai raggiunto il limite gratuito di 3 ricette al giorno. Torna domani o acquista un pacchetto.',
      AI_DAILY_LIMIT: 'Limite di utilizzo dell\'IA raggiunto. Riprova più tardi.',
      TIMEOUT: 'Tempo scaduto durante l\'elaborazione. Riprova.',
      AI_TRUNCATED: 'La ricetta generata è stata interrotta. Riprova.',
      AI_OVERLOADED: 'Il servizio IA è temporaneamente occupato. Riprova tra pochi secondi.',
      SAFETY_BLOCKED: 'Il video è stato bloccato dal filtro di sicurezza.',
      UPLOAD_FAILED: 'Impossibile elaborare il video.',
      INTERNAL_ERROR: 'Si è verificato un errore interno. Riprova.'
    }
  },
  'de-DE': {
    code: 'de-DE',
    languageName: 'German (Deutsch)',
    country: 'Germany',
    measurementSystem: 'metric_eu',
    unitLabel: 'g, ml, EL/TL, °C',
    tempUnit: '°C',
    toTaste: 'Nach Geschmack',
    unspecifiedQty: 'Menge nicht angegeben',
    defaultTitle: 'Rezept',
    unitInstructions:
      'Use natural German culinary terminology and strict metric measurements: grams (g), kilograms (kg), milliliters (ml), liters (L), EL (Esslöffel), TL (Teelöffel), Prise, and Celsius (°C). ALWAYS convert US cups, oz, lb, sticks of butter, and °F into exact grams (g), milliliters (ml), and °C.',
    exampleIngredients: '"4 Eier", "120 ml Öl", "450 g Mehl", "1 EL Backpulver"',
    errors: {
      INVALID_INPUT: 'Bitte füge einen TikTok-Link ein.',
      INVALID_URL: 'Bitte gib einen gültigen TikTok-Link ein.',
      DOWNLOAD_BLOCKED: 'TikTok blockiert Downloads vorübergehend. Bitte versuche es in einigen Minuten erneut.',
      DOWNLOAD_FAILED: 'Das TikTok-Video konnte nicht heruntergeladen werden. Prüfe, ob der Link gültig und öffentlich ist.',
      MULTIPLE_RECIPES: 'Dieses Video enthält mehrere Rezepte. Bitte verwende ein Video mit nur einem Rezept.',
      NO_RECIPE: 'In diesem Video wurde kein klares Rezept gefunden.',
      DAILY_LIMIT_REACHED: 'Du hast das kostenlose Tageslimit von 3 Rezepten erreicht. Komm morgen wieder oder hole dir ein Paket.',
      AI_DAILY_LIMIT: 'KI-Nutzungslimit erreicht. Bitte versuche es später erneut.',
      TIMEOUT: 'Zeitüberschreitung bei der Verarbeitung. Bitte versuche es erneut.',
      AI_TRUNCATED: 'Das Rezept wurde abgeschnitten. Bitte versuche es erneut.',
      AI_OVERLOADED: 'Der KI-Dienst ist vorübergehend ausgelastet. Bitte versuche es gleich erneut.',
      SAFETY_BLOCKED: 'Das Video wurde vom Sicherheitsfilter blockiert.',
      UPLOAD_FAILED: 'Das Video konnte nicht verarbeitet werden.',
      INTERNAL_ERROR: 'Ein interner Fehler ist aufgetreten. Bitte versuche es erneut.'
    }
  },
  'ja-JP': {
    code: 'ja-JP',
    languageName: 'Japanese (日本語)',
    country: 'Japan',
    measurementSystem: 'metric_jp',
    unitLabel: 'g, ml, 大さじ/小さじ, °C',
    tempUnit: '°C',
    toTaste: '適量',
    unspecifiedQty: '分量未記載',
    defaultTitle: 'レシピ',
    unitInstructions:
      'Use natural Japanese recipe phrasing and Japanese metric measurements: g, ml, 大さじ (15 ml), 小さじ (5 ml), カップ (Japanese 200 ml cup — convert US 240 ml cups accurately into ml/g!), and °C. Convert oz, lb, sticks of butter, and °F into exact g, ml, and °C.',
    exampleIngredients: '"卵 4個", "サラダ油 120 ml", "薄力粉 450 g", "ベーキングパウダー 大さじ1"',
    errors: {
      INVALID_INPUT: 'TikTokのリンクを入力してください。',
      INVALID_URL: '有効なTikTokのリンクを入力してください。',
      DOWNLOAD_BLOCKED: 'TikTokが一時的にダウンロードを制限しています。数分後にもう一度お試しください。',
      DOWNLOAD_FAILED: 'TikTok動画をダウンロードできませんでした。リンクが有効で公開されているか確認してください。',
      MULTIPLE_RECIPES: 'この動画には複数のレシピが含まれています。1つのレシピの動画をお試しください。',
      NO_RECIPE: 'この動画に明確なレシピが見つかりませんでした。',
      DAILY_LIMIT_REACHED: '1日3回までの無料上限に達しました。明日またお試しいただくか、レシピパックをご利用ください。',
      AI_DAILY_LIMIT: 'AIの利用上限に達しました。しばらくしてからお試しください。',
      TIMEOUT: '処理がタイムアウトしました。もう一度お試しください。',
      AI_TRUNCATED: 'レシピが長すぎて途中で切れました。もう一度お試しください。',
      AI_OVERLOADED: 'AIサービスが一時的に混雑しています。数秒後にもう一度お試しください。',
      SAFETY_BLOCKED: '安全フィルターにより動画がブロックされました。',
      UPLOAD_FAILED: '動画を処理できませんでした。',
      INTERNAL_ERROR: 'レシピの抽出中にエラーが発生しました。もう一度お試しください。'
    }
  }
};

const DEFAULT_LOCALE = 'pt-BR';

function resolveLocale(rawLocale) {
  if (!rawLocale || typeof rawLocale !== 'string') return LOCALES[DEFAULT_LOCALE];
  const clean = rawLocale.trim().replace('_', '-');
  if (LOCALES[clean]) return LOCALES[clean];
  // Case-insensitive exact match
  const lower = clean.toLowerCase();
  for (const key of Object.keys(LOCALES)) {
    if (key.toLowerCase() === lower) return LOCALES[key];
  }
  // Prefix fallback (e.g., "en" → "en-US", "es" → "es-MX", "pt" → "pt-BR", "fr" → "fr-FR")
  const lang = lower.split('-')[0];
  if (lang === 'en') return LOCALES['en-US'];
  if (lang === 'es') return LOCALES['es-MX'];
  if (lang === 'pt') return LOCALES['pt-BR'];
  if (lang === 'fr') return LOCALES['fr-FR'];
  if (lang === 'it') return LOCALES['it-IT'];
  if (lang === 'de') return LOCALES['de-DE'];
  if (lang === 'ja') return LOCALES['ja-JP'];
  return LOCALES[DEFAULT_LOCALE];
}

function getLocalizedError(localeCode, errorCode, fallback) {
  const loc = resolveLocale(localeCode);
  return (loc.errors && loc.errors[errorCode]) || fallback || LOCALES[DEFAULT_LOCALE].errors[errorCode] || 'Internal error';
}

// ========================================================================
// Prompts multilíngues e detecção internacional de legendas/quantidades
// ========================================================================

function buildSystemInstruction(locale) {
  const loc = typeof locale === 'string' ? resolveLocale(locale) : (locale || LOCALES[DEFAULT_LOCALE]);
  return `You are a fast, accurate culinary recipe extractor.

## SOURCES
Content may come from ANY language via video audio/narration, on-screen text, and/or post caption. Consider ALL available sources.

## TARGET LANGUAGE & COUNTRY MEASUREMENT ADAPTATION (MANDATORY)
- Target output language: ${loc.languageName} (Region/Country: ${loc.country}).
- Regardless of the original language of the video or caption, write EVERY text field of the JSON (titulo, rendimento, ingredientes, modo_preparo, calorias_totais, erro) strictly in ${loc.languageName}, with natural, grammatically correct culinary wording.
- Measurement units for ${loc.country}: ${loc.unitInstructions}
- Converting a stated quantity from the video's unit system to ${loc.country}'s measurement system (e.g., °F ↔ °C, cups ↔ g/ml, oz/lb ↔ g/kg) is REQUIRED and is NOT inventing ingredients.

## STRICT ANTI-HALLUCINATION RULES (NEVER VIOLATE)
1. NEVER invent, guess, or add ingredients, quantities, or steps that were NOT explicitly spoken, shown on screen, or written in the caption.
2. If an ingredient's quantity is not stated anywhere, use "${loc.toTaste}" or "${loc.unspecifiedQty}" — NEVER invent a number.
3. If the video AND caption do NOT contain a recipe (e.g., music only with no narration, cooking text, or recipe caption), return ONLY the "erro" field in ${loc.languageName}.
4. Keep preparation steps concise, clear, and direct (this speeds up extraction).
5. Extract the title from the video or caption and translate/adapt it to ${loc.languageName}. If unnamed, write a concise descriptive title in ${loc.languageName}.
6. Estimate calories (kcal) per ingredient and total based on standard nutritional values, without inventing ingredients.
7. If the video is a compilation with MULTIPLE recipes, extract ONLY the FIRST complete recipe.
8. NEVER leave the ingredients list empty if ingredients are mentioned or used during the video. Gather ALL ingredients cited at any moment (even if only mentioned during preparation steps) with their stated quantities adapted to ${loc.country}'s units.`;
}

// Detecção multilíngue de legenda com receita completa (ativa a rota rápida de 1-3s para qualquer idioma!)
const MULTILINGUAL_CAPTION_RE = /ingredientes?|modo de preparo|preparo|colher|x[íi]cara|gramas?|ingredients?|instructions?|directions?|method|tablespoons?|teaspoons?|\btbsp\b|\btsp\b|\bcups?\b|\boz\b|\blbs?\b|preheat|bake at|preparaci[óo]n|cucharad|tazas?|ingr[ée]dients?|pr[ée]paration|cuill[èe]re|ingredienti|procedimento|cucchiai|zutaten|zubereitung|essl[öo]ffel|teel[öo]ffel|材料|作り方|大さじ|小さじ|\d+\s*(?:g|kg|ml|cl|l|oz|lb|°c|°f)\b/i;

function captionLooksLikeRecipe(description) {
  if (!description || description.length < 90) return false;
  return MULTILINGUAL_CAPTION_RE.test(description);
}

// Detecção multilíngue de quantidade presente no item de ingrediente (evita falsos positivos de 2ª chamada em receitas internacionais!)
const MULTILINGUAL_QTY_RE = /\d|½|¼|¾|⅓|⅔|⅛|\bmei[ao]\b|\buma?\b|\bdois\b|\bduas\b|\btr[êe]s\b|\bquatro\b|\bcinco\b|\bseis\b|\bsete\b|\boito\b|\bnove\b|\bdez\b|\bd[úu]zia|x[íi]cara|ch[áa]vena|colher|pitada|copo|lata|pacote|caixa|dente|\bfio\b|gota|punhado|ma[çc]o|tablete|\bgramas?\b|\bkg\b|\bml\b|\bcl\b|litro|a gosto|quantidade n[ãa]o|\bhalf\b|\bquarter\b|\bone\b|\btwo\b|\bthree\b|\bfour\b|\bfive\b|\bsix\b|\bdozen\b|\bcups?\b|\btbsp\b|\btsp\b|tablespoon|teaspoon|\boz\b|\blbs?\b|\bpounds?\b|\bounces?\b|\bpinch\b|\bdash\b|\bsplash\b|\bcloves?\b|\bhandful\b|\bbunch\b|\bslices?\b|\bsprigs?\b|\bcan\b|\bpack\b|\bstick\b|to taste|as needed|not specified|\buna?\b|\bdos\b|\btres\b|taza|cucharad|pizca|diente|pu[ñn]ado|al gusto|no especificad|cuill[èe]re|pinc[ée]e|verre|gousse|selon votre go[ûu]t|non pr[ée]cis[ée]|cucchiai|pizzico|spicchio|\bq\.?b\.?\b|quanto basta|non specificat|\bel\b|\btl\b|prise|zehe|nach geschmack|nicht angegeben|適量|少々|大さじ|小さじ|カップ|個|本|枚|片|分量未記載/i;

module.exports = {
  LOCALES,
  DEFAULT_LOCALE,
  resolveLocale,
  getLocalizedError,
  buildSystemInstruction,
  captionLooksLikeRecipe,
  MULTILINGUAL_QTY_RE
};
