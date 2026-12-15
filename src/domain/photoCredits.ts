import type { TreePhotoKind } from './trees'

/**
 * Autoři fotek z Wikimedia Commons. Licence CC BY / CC BY-SA vyžadují uvést autora,
 * licenci a odkaz – proto jsou v Nastavení u verze aplikace. Seznam se generuje
 * při stahování fotek, ručně se neupravuje.
 */
export interface PhotoCredit {
  readonly speciesId: string
  readonly kind: TreePhotoKind
  readonly author: string
  readonly license: string
  readonly licenseUrl: string
  readonly sourceUrl: string
}

export const PHOTO_CREDITS: readonly PhotoCredit[] = [
  {speciesId: "dub",kind: "tree",author: "Pierre-Jacques DESPA",license: "CC BY-SA 4.0",licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",sourceUrl: "https://commons.wikimedia.org/wiki/File:Old_Oak_in_Mont.jpg"},
  {speciesId: "dub",kind: "leaf",author: "Ayotte, Gilles, 1948-",license: "CC BY-SA 4.0",licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",sourceUrl: "https://commons.wikimedia.org/wiki/File:Quercus_robur_15-p.bot-quercus.robur-013.jpg"},
  {speciesId: "dub",kind: "fruit",author: "Jebulon",license: "CC0",licenseUrl: "http://creativecommons.org/publicdomain/zero/1.0/deed.en",sourceUrl: "https://commons.wikimedia.org/wiki/File:Ch%C3%AAne_glands.jpg"},
  {speciesId: "buk",kind: "tree",author: "Jean-Pol Grandmont",license: "CC BY-SA 3.0",licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",sourceUrl: "https://commons.wikimedia.org/wiki/File:Fagus_sylvatica_JPG2a.jpg"},
  {speciesId: "buk",kind: "leaf",author: "Dominicus Johannes Bergsma",license: "CC BY-SA 3.0",licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",sourceUrl: "https://commons.wikimedia.org/wiki/File:Blad_van_beuk_(Fagus_sylvatica)_02.JPG"},
  {speciesId: "buk",kind: "fruit",author: "Dominicus Johannes Bergsma",license: "CC BY-SA 4.0",licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",sourceUrl: "https://commons.wikimedia.org/wiki/File:Opengebarsten_vrucht_van_beuk_(Fagus_sylvatica)_(d.j.b.)_02.jpg"},
  {speciesId: "lipa",kind: "tree",author: "JiriMatejicek",license: "CC BY-SA 3.0",licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",sourceUrl: "https://commons.wikimedia.org/wiki/File:Persikov_lipa.jpg"},
  {speciesId: "lipa",kind: "leaf",author: "Dmitry Makeev",license: "CC BY-SA 4.0",licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",sourceUrl: "https://commons.wikimedia.org/wiki/File:2020_year._Herbarium._Tilia_cordata._img-003.jpg"},
  {speciesId: "lipa",kind: "fruit",author: "Didier Descouens",license: "CC BY-SA 4.0",licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",sourceUrl: "https://commons.wikimedia.org/wiki/File:Tilia_cordata_MHNT.BOT.2004.0.780.jpg"},
  {speciesId: "javor",kind: "tree",author: "Włodzimierz Wysocki",license: "CC BY-SA 3.0",licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",sourceUrl: "https://commons.wikimedia.org/wiki/File:Acer_platanoides_in_autumn_colors.JPG"},
  {speciesId: "javor",kind: "leaf",author: "Andrew Butko",license: "CC BY-SA 3.0",licenseUrl: "http://creativecommons.org/licenses/by-sa/3.0/",sourceUrl: "https://commons.wikimedia.org/wiki/File:Acer_platanoides_scanned_leaf.jpg"},
  {speciesId: "javor",kind: "fruit",author: "Andrey Butko",license: "CC BY-SA 3.0",licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",sourceUrl: "https://commons.wikimedia.org/wiki/File:Acer_platanoides_fruit_(Ab_plant_146).jpg"},
  {speciesId: "jirovec",kind: "tree",author: "JLPC",license: "CC BY-SA 3.0",licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",sourceUrl: "https://commons.wikimedia.org/wiki/File:St-Pierre-d'Exideuil_Route%26marronnier_2013.jpg"},
  {speciesId: "jirovec",kind: "leaf",author: "Andrikkos",license: "CC BY-SA 3.0",licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",sourceUrl: "https://commons.wikimedia.org/wiki/File:Aesculus_hippocastanum_scanned_leaf.png"},
  {speciesId: "jirovec",kind: "fruit",author: "Dominicus Johannes Bergsma",license: "CC BY-SA 4.0",licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",sourceUrl: "https://commons.wikimedia.org/wiki/File:Afgevallen_kastanje_van_een_paardenkastanje_(Aesculus)_10-10-2021_(d.j.b.)_02.jpg"},
  {speciesId: "briza",kind: "tree",author: "Roman Eisele",license: "CC BY-SA 4.0",licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",sourceUrl: "https://commons.wikimedia.org/wiki/File:Ilsfeld_-_Schozach_-_Schozacher_H%C3%B6he_-_Birke_vor_Sonnenuntergangs-Himmel_(1).jpg"},
  {speciesId: "briza",kind: "leaf",author: "Peter O'Connor aka anemoneprojectors from Stevenage, United Kingdom",license: "CC BY-SA 2.0",licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0",sourceUrl: "https://commons.wikimedia.org/wiki/File:Silver_Birch_(Betula_pendula)_autumn_leaf,_catkins_and_bud_(8255151787).jpg"},
  {speciesId: "briza",kind: "fruit",author: "Andrey Butko",license: "CC BY-SA 3.0",licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",sourceUrl: "https://commons.wikimedia.org/wiki/File:Betula_pendula_in_Sedovo_1.jpg"},
  {speciesId: "jablon",kind: "tree",author: "Claus Antes",license: "CC BY-SA 2.0",licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0",sourceUrl: "https://commons.wikimedia.org/wiki/File:Alter_Apfelbaum_-_old_apple_tree_-_Flickr_-_doerrebachtaler.jpg"},
  {speciesId: "jablon",kind: "leaf",author: "Unuplusunu",license: "CC0",licenseUrl: "http://creativecommons.org/publicdomain/zero/1.0/deed.en",sourceUrl: "https://commons.wikimedia.org/wiki/File:Apple_leaves.jpg"},
  {speciesId: "jablon",kind: "fruit",author: "H. Zell",license: "CC BY-SA 3.0",licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",sourceUrl: "https://commons.wikimedia.org/wiki/File:Malus_domestica_001.jpg"},
  {speciesId: "smrk",kind: "tree",author: "Vera Buhl",license: "CC BY-SA 3.0",licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",sourceUrl: "https://commons.wikimedia.org/wiki/File:2009-09-22_(2)_Picea_abies.jpg"},
  {speciesId: "smrk",kind: "leaf",author: "Steinsplitter",license: "CC BY-SA 3.0",licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",sourceUrl: "https://commons.wikimedia.org/wiki/File:Gemeine_Fichte_(Picea_abies)_1.JPG"},
  {speciesId: "smrk",kind: "fruit",author: "MrPanyGoff",license: "CC BY-SA 3.0",licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",sourceUrl: "https://commons.wikimedia.org/wiki/File:Norway_Spruce_cones_(Picea_abies).jpg"},
  {speciesId: "borovice",kind: "tree",author: "T. Kebert",license: "CC BY-SA 4.0",licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",sourceUrl: "https://commons.wikimedia.org/wiki/File:Pinus_sylvestris_TK_2023-05-06_4.jpg"},
  {speciesId: "borovice",kind: "leaf",author: "George Chernilevsky",license: "CC BY 4.0",licenseUrl: "https://creativecommons.org/licenses/by/4.0",sourceUrl: "https://commons.wikimedia.org/wiki/File:Pinus_sylvestris_2026_G2.jpg"},
  {speciesId: "borovice",kind: "fruit",author: "George Chernilevsky",license: "CC BY-SA 4.0",licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",sourceUrl: "https://commons.wikimedia.org/wiki/File:Pinus_sylvestris_2020_G2.jpg"},
  {speciesId: "jedle",kind: "tree",author: "Luis Miguel Bugallo Sánchez (Lmbuga)",license: "CC BY-SA 3.0",licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",sourceUrl: "https://commons.wikimedia.org/wiki/File:Abies_alba,_Les_Pardines,_Andorra_250.jpg"},
  {speciesId: "jedle",kind: "leaf",author: "Moinats",license: "CC BY-SA 4.0",licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",sourceUrl: "https://commons.wikimedia.org/wiki/File:Gros_plan_aiguilles_sapin_pectin%C3%A9.jpg"},
  {speciesId: "jedle",kind: "fruit",author: "Jerzy Opioła",license: "CC BY-SA 3.0",licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",sourceUrl: "https://commons.wikimedia.org/wiki/File:Abies_alba_R1.JPG"},
  {speciesId: "liska",kind: "tree",author: "KENPEI",license: "CC BY-SA 3.0",licenseUrl: "http://creativecommons.org/licenses/by-sa/3.0/",sourceUrl: "https://commons.wikimedia.org/wiki/File:Corylus_avellana1.jpg"},
  {speciesId: "liska",kind: "leaf",author: "Dmitry Makeev",license: "CC BY-SA 4.0",licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",sourceUrl: "https://commons.wikimedia.org/wiki/File:2020_year._Herbarium._Corylus_avellana._img-001.jpg"},
  {speciesId: "liska",kind: "fruit",author: "Dominicus Johannes Bergsma.",license: "CC BY-SA 4.0",licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",sourceUrl: "https://commons.wikimedia.org/wiki/File:Hazelnoten_aan_een_hazelaar_19-08-2026_(d.j.b.)_02.jpg"},
  {speciesId: "sipek",kind: "tree",author: "Andrew Butko",license: "CC BY-SA 3.0",licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",sourceUrl: "https://commons.wikimedia.org/wiki/File:Rosa_canina_in_Donetsk.jpg"},
  {speciesId: "sipek",kind: "leaf",author: "Mireille LAFOSSE",license: "CC BY-SA 2.0 fr",licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0/fr/deed.en",sourceUrl: "https://commons.wikimedia.org/wiki/File:Rosa_canina_leaf_(06).jpg"},
  {speciesId: "sipek",kind: "fruit",author: "Björn S.",license: "CC BY-SA 3.0",licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",sourceUrl: "https://commons.wikimedia.org/wiki/File:Dog_rose_-_Rosa_canina_-_panoramio.jpg"},
  {speciesId: "bez",kind: "tree",author: "Johann Jaritz",license: "CC BY-SA 4.0",licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",sourceUrl: "https://commons.wikimedia.org/wiki/File:P%C3%B6rtschach_Winklern_10.-Oktober-Stra%C3%9Fe_69_Wohnhaus_Hollerbusch_28052024_5041.jpg"},
  {speciesId: "bez",kind: "leaf",author: "AnRo0002",license: "CC0",licenseUrl: "http://creativecommons.org/publicdomain/zero/1.0/deed.en",sourceUrl: "https://commons.wikimedia.org/wiki/File:20170921Sambucus_nigra1.jpg"},
  {speciesId: "bez",kind: "fruit",author: "Rosser1954",license: "CC BY-SA 4.0",licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",sourceUrl: "https://commons.wikimedia.org/wiki/File:Elder_berry_(Sambucus_nigra)._Knockentiber._North_Ayrshire.jpg"},
]
