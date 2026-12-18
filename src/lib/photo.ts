// 名前+グループから Wikipedia 公開APIで本人写真を探す。失敗時は手入力へ。
export type PhotoResult = { photoUrl: string; sourceUrl: string; label: string };
async function wiki(lang: string, title: string): Promise<PhotoResult | null> {
  const url = `https://${lang}.wikipedia.org/w/api.php?action=query&format=json&origin=*&prop=pageimages&piprop=original&titles=${encodeURIComponent(title)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`wikipedia ${res.status}`);
  const json: any = await res.json();
  const pages = json?.query?.pages ?? {};
  for (const p of Object.values<any>(pages)) {
    if (p?.original?.source) {
      return { photoUrl: p.original.source, sourceUrl: `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(p.title)}`, label: `Wikipedia (${lang})` };
    }
  }
  return null;
}
export async function fetchIdolPhoto(name: string, groupName: string): Promise<PhotoResult | null> {
  const candidates = [name, `${name} (${groupName})`, `${name} ${groupName}`];
  for (const lang of ["ja", "en", "ko"]) {
    for (const title of candidates) {
      const hit = await wiki(lang, title);
      if (hit) return hit;
    }
  }
  return null;
}
