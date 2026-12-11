/**
 * Policy page drafts for the client presentation. The wording is generic and
 * company details are bracketed placeholders. Have them reviewed before the shop goes live.
 */

export type PolicySection = { heading: string; paragraphs?: string[]; list?: string[] };
export type Policy = {
  slug: "tagastus" | "tingimused" | "privaatsus";
  title: string;
  lede: string;
  sections: PolicySection[];
};

export const policies: Record<Policy["slug"], Policy> = {
  tagastus: {
    slug: "tagastus",
    title: "Tagastus ja raha tagasi",
    lede: "Kui toode ei sobi, saad selle tagastada. Siin on lühidalt, kuidas see käib.",
    sections: [
      {
        heading: "Taganemisõigus",
        paragraphs: [
          "Sul on õigus 14 päeva jooksul pärast toote kättesaamist ostust taganeda, ilma põhjust ütlemata.",
          "Toode peab olema kasutamata, puhas ja originaalpakendis.",
        ],
      },
      {
        heading: "Kuidas tagastada",
        list: [
          "Kirjuta meile e-posti aadressil info@mummu.ee ja lisa tellimuse number.",
          "Saadame sulle tagastusaadressi.",
          "Pakenda toode korralikult ja saada see meile.",
        ],
      },
      {
        heading: "Raha tagasi",
        paragraphs: [
          "Kanname raha sama maksevahendiga tagasi 14 päeva jooksul pärast seda, kui oleme tagastatud toote kätte saanud.",
          "Tagastuse postikulu katab ostja, kui toode ei ole defektiga.",
        ],
      },
      {
        heading: "Defektiga toode",
        paragraphs: ["Kui toode saabus katki või ei vasta kirjeldusele, anna meile sellest teada. Vahetame toote või maksame raha tagasi ning katame postikulu."],
      },
    ],
  },
  tingimused: {
    slug: "tingimused",
    title: "Müügitingimused",
    lede: "Need tingimused kehtivad kõigile ostudele MUMMU e-poes.",
    sections: [
      {
        heading: "Müüja",
        paragraphs: ["[Ettevõtte nimi], registrikood [registrikood], aadress [aadress], e-post info@mummu.ee."],
      },
      {
        heading: "Tellimine",
        paragraphs: [
          "Tellimus on kinnitatud, kui oleme saatnud sulle tellimuse kinnituse e-postiga. Hinnad on eurodes ja sisaldavad käibemaksu.",
        ],
      },
      {
        heading: "Makse",
        paragraphs: ["Saad maksta Eesti pankade pangalinkidega (Swedbank, SEB, LHV, Luminor, Coop Pank, Citadele) või Visa ja Mastercardi kaardiga. Tellimus läheb pakkimisele pärast makse laekumist."],
      },
      {
        heading: "Tarne",
        paragraphs: [
          "Saadame tellimuse Omniva või SmartPosti pakiautomaati, tavaliselt 1 kuni 3 tööpäevaga. Tarnekulu näed kassas. Tellimused alates 50 eurost tarnime tasuta.",
        ],
      },
      {
        heading: "Pretensioonid",
        paragraphs: ["Kui toode ei vasta lepingule, anna meile sellest teada e-posti aadressil info@mummu.ee. Vaidlused püüame lahendada läbirääkimistega."],
      },
    ],
  },
  privaatsus: {
    slug: "privaatsus",
    title: "Privaatsuspoliitika",
    lede: "Siin on kirjas, milliseid andmeid me kogume ja mida nendega teeme.",
    sections: [
      {
        heading: "Vastutav töötleja",
        paragraphs: ["[Ettevõtte nimi], registrikood [registrikood], e-post info@mummu.ee."],
      },
      {
        heading: "Milliseid andmeid kogume",
        list: [
          "tellimuse andmed: nimi, tarneaadress, e-posti aadress ja telefon",
          "maksega seotud andmed, mida töötleb makseteenuse pakkuja",
          "sõnumid, mille sa meile kirjutad",
        ],
      },
      {
        heading: "Milleks neid kasutame",
        paragraphs: [
          "Kasutame andmeid tellimuse täitmiseks, tarneks, klienditoeks ja raamatupidamiskohustuste täitmiseks. Uudiskirja saadame ainult siis, kui oled selleks nõusoleku andnud.",
        ],
      },
      {
        heading: "Kui kaua hoiame",
        paragraphs: ["Raamatupidamisandmeid hoiame seaduses nõutud aja. Muud andmed kustutame, kui neid pole enam vaja."],
      },
      {
        heading: "Sinu õigused",
        paragraphs: [
          "Sul on õigus oma andmetega tutvuda, neid parandada või kustutada lasta ning töötlemisele vastu vaielda. Kirjuta meile info@mummu.ee. Kui oled rahulolematu, võid pöörduda Andmekaitse Inspektsiooni poole.",
        ],
      },
    ],
  },
};
