import { DialogueState } from '../types';
import { PORTRAITS } from './loreAndItems';

type NpcSpec = Omit<DialogueState, 'lineIndex'>;

const RAW_NPC_DIALOGUES: Record<string, NpcSpec> = {
  // === PERSONNAGES SECONDAIRES PERMANENTS ===
  marchand_ambulant: {
    speakerFr: 'Le Marchand Ambulant',
    speakerEn: 'The Traveling Merchant',
    roleFr: 'Compagnon de route & Vendeur',
    roleEn: 'Traveling Companion & Merchant',
    portraitColor: '#f59e0b',
    linesFr: [
      '« Salam Ziad ! Je sillonne les routes du Maroc et du Maghreb malgré les barrages. Tant que tu tiens ta lame, mes sacs resteront ouverts pour toi. »',
      '« J’ai des charmes anciens, des éclats de masque et des fioles d’âme. Regarde ce qui peut servir ta révolte ! »',
    ],
    linesEn: [
      '"Salam Ziad! I roam the roads of Morocco and the Maghreb despite every blockade. As long as you carry your blade, my wares are yours."',
      '"I carry ancient charms, mask shards, and soul vessels. Take what strengthens your uprising!"',
    ],
    onFinishAction: 'open_shop',
  },
  cheval_arabe: {
    speakerFr: 'Le Cheval Arabe',
    speakerEn: 'The Arabian Horse',
    roleFr: 'Première monture fidèle de Ziad',
    roleEn: 'Ziad’s Faithful First Mount',
    portraitColor: '#38bdf8',
    portraitUrl: PORTRAITS.burak,
    linesFr: [
      'Le fier étalon arabe frappe les dalles de son sabot et baisse l’encolure. Tu peux le monter à tout moment avec [C] ou voyager d’un relais à l’autre.',
    ],
    linesEn: [
      'The proud Arabian stallion strikes the flagstones and lowers its neck. You can mount it anytime with [C] or gallop between discovered stables.',
    ],
    onFinishAction: 'open_fast_travel',
  },

  // === ACTE I : ZONE 1 — LE QUARTIER DE ZIAD ===
  vieux_voyageur: {
    speakerFr: 'Le Vieux Voyageur',
    speakerEn: 'The Old Traveler',
    roleFr: 'Ancien du Quartier',
    roleEn: 'Neighborhood Elder',
    portraitColor: '#94a3b8',
    linesFr: [
      '« Ziad… Chaque nuit, les taxes montent et les portes de la médina se referment. Si tu oses partir vers l’est, n’oublie pas de frapper vers le bas sur les lanternes pour rebondir ! »',
    ],
    linesEn: [
      '"Ziad… Every night taxes rise and the medina gates tighten. If you head east, remember to strike downward on lanterns to pogo skyward!"',
    ],
  },
  habitants_quartier: {
    speakerFr: 'Les Habitants du Quartier',
    speakerEn: 'Neighborhood Citizens',
    roleFr: 'Citoyens de la Médina',
    roleEn: 'Medina Citizens',
    portraitColor: '#60a5fa',
    linesFr: [
      '« Nos boutiques ferment une à une sous le poids des décrets du Gouverneur cramoisi… Si quelqu’un peut rallumer l’espoir, c’est toi, Ziad. »',
    ],
    linesEn: [
      '"Our shops close one by one under the Crimson Governor’s decrees… If anyone can rekindle hope, it is you, Ziad."',
    ],
  },

  // === ACTE I : ZONE 2 — L'ANCIENNE MÉDINA ===
  marchand_souk: {
    speakerFr: 'Le Marchand du Souk',
    speakerEn: 'The Souk Merchant',
    roleFr: 'Commerçant d’épices',
    roleEn: 'Spice Trader',
    portraitColor: '#d97706',
    linesFr: [
      '« Le Gardien du Rebond bloque la grand-place avec ses sauts titanesques. Terrasse-le si tu veux poursuivre vers le Quartier des Impôts ! »',
    ],
    linesEn: [
      '"The Bounce Guardian blocks the main square with thunderous leaps. Defeat him to push onward to the Tax District!"',
    ],
  },
  conteur: {
    speakerFr: 'Le Conteur',
    speakerEn: 'The Storyteller',
    roleFr: 'Garde-mémoire du Souk',
    roleEn: 'Lorekeeper of the Souk',
    portraitColor: '#a78bfa',
    linesFr: [
      '« Jadis, les toits de l’ancienne médina résonnaient de chants. Aujourd’hui, les murs fissurés cachent des passages oubliés : frappe les pierres fêlées avec ta lame. »',
    ],
    linesEn: [
      '"Once, these ancient rooftops echoed with music. Today, cracked walls hide forgotten passages—slash fissured stones to uncover secrets."',
    ],
  },
  prisonnier_libere: {
    speakerFr: 'Le Prisonnier Libéré',
    speakerEn: 'The Freed Prisoner',
    roleFr: 'Rescapé des geôles',
    roleEn: 'Dungeon Survivor',
    portraitColor: '#34d399',
    linesFr: [
      '« Merci d’avoir brisé mes chaînes ! Prends garde aux collecteurs plus loin : ils confisquent tout ce que possèdent les voyageurs. »',
    ],
    linesEn: [
      '"Thank you for breaking my chains! Beware the tax collectors ahead—they confiscate everything travelers carry."',
    ],
  },
  gardien_porte: {
    speakerFr: 'Le Gardien de la Porte',
    speakerEn: 'The Gatekeeper',
    roleFr: 'Sentinelle repentie',
    roleEn: 'Repentant Watchman',
    portraitColor: '#64748b',
    linesFr: [
      '« J’ai reçu l’ordre de ne laisser passer personne sans laissez-passer. Mais face à ta détermination, je ferme les yeux… Passe, citoyen. »',
    ],
    linesEn: [
      '"I was ordered to bar everyone without a permit. Yet facing your resolve, I shall look the other way… Go forth, citizen."',
    ],
  },

  // === ACTE I : ZONE 3 — LE QUARTIER DES IMPÔTS ===
  commercant_ruine: {
    speakerFr: 'Le Commerçant Ruiné',
    speakerEn: 'The Ruined Shopkeeper',
    roleFr: 'Victime fiscale',
    roleEn: 'Taxed Artisan',
    portraitColor: '#ef4444',
    linesFr: [
      '« Ils ont saisi mon métier à tisser, mes lanternes et jusqu’à mes derniers Dirhams ! Le Collecteur d’impôts rit du haut de son coffre blindé. »',
    ],
    linesEn: [
      '"They seized my loom, my lanterns, and my final Dirhams! The Tax Collector laughs atop his armored vault."',
    ],
  },
  comptable: {
    speakerFr: 'Le Comptable',
    speakerEn: 'The Accountant',
    roleFr: 'Scribe des registres',
    roleEn: 'Ledger Scribe',
    portraitColor: '#94a3b8',
    linesFr: [
      '« Les chiffres sont truqués depuis des années. La moitié des impôts file directement vers la Cité du Gouverneur et le Faux Président ! »',
    ],
    linesEn: [
      '"The ledgers have been rigged for years. Half the taxes vanish straight into the Governor’s City and Le Faux Président’s coffers!"',
    ],
  },
  collecteur_repenti: {
    speakerFr: 'Le Collecteur Repenti',
    speakerEn: 'The Repentant Collector',
    roleFr: 'Ancien percepteur',
    roleEn: 'Former Enforcer',
    portraitColor: '#38bdf8',
    linesFr: [
      '« J’ai vu trop de larmes pour continuer ce sale boulot. Vise les interstices entre les rafales d’or du Collecteur d’impôts ! »',
    ],
    linesEn: [
      '"I saw too many tears to keep enforcing that tyranny. Strike between the Tax Collector’s gilded barrages!"',
    ],
  },
  marchande_ambulante: {
    speakerFr: 'La Marchande Ambulante',
    speakerEn: 'The Peddler Woman',
    roleFr: 'Marchande clandestine',
    roleEn: 'Clandestine Trader',
    portraitColor: '#fbbf24',
    linesFr: [
      '« J’ai sauvé quelques reliques avant les saisies. Veux-tu voir mon étal ? »',
    ],
    linesEn: [
      '"I hid a few relics before the seizures. Care to browse my wares?"',
    ],
    onFinishAction: 'open_shop',
  },

  // === ACTE I : ZONE 4 — LE QUARTIER JUDICIAIRE ===
  greffier: {
    speakerFr: 'Le Greffier',
    speakerEn: 'The Court Clerk',
    roleFr: 'Copiste du tribunal',
    roleEn: 'Tribunal Scribe',
    portraitColor: '#cbd5e1',
    linesFr: [
      '« Ici, les verdicts sont rédigés avant même l’ouverture du procès. Le Juge ne connaît que la masse et la sentence immédiate. »',
    ],
    linesEn: [
      '"Here, verdicts are inked before trials even begin. The Judge knows only the gavel and swift condemnation."',
    ],
  },
  ancien_prisonnier: {
    speakerFr: 'L’Ancien Prisonnier',
    speakerEn: 'The Former Prisoner',
    roleFr: 'Vétéran des cellules',
    roleEn: 'Cell Veteran',
    portraitColor: '#94a3b8',
    linesFr: [
      '« Si tu vaincs le Juge, tu hériteras des Griffes de Zellige pour escalader les hautes tours de la Cité du Gouverneur ! »',
    ],
    linesEn: [
      '"Defeat the Judge, and you will claim the Zellige Claws to scale the tall shafts of the Governor’s City!"',
    ],
  },
  temoin: {
    speakerFr: 'Le Témoin',
    speakerEn: 'The Witness',
    roleFr: 'Témoin caché',
    roleEn: 'Hidden Witness',
    portraitColor: '#f59e0b',
    linesFr: [
      '« J’ai vu le Maire et le Banquier signer l’arrêt de mort de notre quartier. Ne me trahis pas, mais fais éclater la vérité ! »',
    ],
    linesEn: [
      '"I saw the Mayor and the Banker sign our district’s ruin. Keep me hidden, and bring their crimes to light!"',
    ],
  },
  gardien_archives: {
    speakerFr: 'Le Gardien des Archives',
    speakerEn: 'The Archive Keeper',
    roleFr: 'Conservateur judiciaire',
    roleEn: 'Judicial Archivist',
    portraitColor: '#38bdf8',
    linesFr: [
      '« Ces parchemins prouvent que l’autorité du Gouverneur cramoisi est illégitime depuis le début. »',
    ],
    linesEn: [
      '"These scrolls prove the Crimson Governor’s mandate was unlawful from the very start."',
    ],
  },

  // === ACTE I : ZONE 5 — LA CITÉ DU GOUVERNEUR ===
  cartographe: {
    speakerFr: 'Le Cartographe',
    speakerEn: 'The Cartographer',
    roleFr: 'Traceur de cartes',
    roleEn: 'Master Mapmaker',
    portraitColor: '#38bdf8',
    linesFr: [
      '« Tu arpentes toute la cité ! Tiens, laisse-moi reporter les routes connues de l’Acte I sur ton carnet [M]. »',
    ],
    linesEn: [
      '"You’re charting the entire city! Let me mark all Act I routes onto your journal map [M]."',
    ],
    onFinishAction: 'reveal_map',
  },
  marchand_cartes: {
    speakerFr: 'Le Marchand de Cartes',
    speakerEn: 'The Map Seller',
    roleFr: 'Vendeur de boussoles & charmes',
    roleEn: 'Compass & Charm Vendor',
    portraitColor: '#fbbf24',
    linesFr: [
      '« Sans Boussole ni charme de lame, les remparts de la Cité te dévoreront. Prends ce dont tu as besoin ! »',
    ],
    linesEn: [
      '"Without a compass or blade charm, the city ramparts will swallow you whole. Stock up!"',
    ],
    onFinishAction: 'open_shop',
  },
  forgeron: {
    speakerFr: 'Le Forgeron',
    speakerEn: 'The Blacksmith',
    roleFr: 'Maître d’armes',
    roleEn: 'Master Bladesmith',
    portraitColor: '#f43f5e',
    linesFr: [
      '« L’acier du peuple mérite d’être trempé dans la braise. Apporte des Dirhams et j’affûterai ton sabre ! »',
    ],
    linesEn: [
      '"The people’s steel deserves fire tempering. Bring Dirhams and I will sharpen your saber!"',
    ],
    onFinishAction: 'open_forge',
  },
  messager: {
    speakerFr: 'Le Messager',
    speakerEn: 'The Messenger',
    roleFr: 'Courrier de la Cité',
    roleEn: 'City Courier',
    portraitColor: '#a78bfa',
    linesFr: [
      '« Le Maire et le Banquier verrouillent les deux portes de la cité ! Il te faudra vaincre l’un puis l’autre pour atteindre la Frontière militaire. »',
    ],
    linesEn: [
      '"The Mayor and the Banker lock both city gates! Defeat each to reach the Military Border."',
    ],
  },

  // === ACTE I : ZONE 6 — LA FRONTIÈRE MILITAIRE ===
  soldat_deserteur: {
    speakerFr: 'Le Soldat Déserteur',
    speakerEn: 'The Deserter Soldier',
    roleFr: 'Ancien fantassin',
    roleEn: 'Former Infantryman',
    portraitColor: '#64748b',
    linesFr: [
      '« J’ai jeté mon casque quand le Général et le Bourreau de fer ont reçu l’ordre de tirer sur la foule. Frappe vite et reste mobile ! »',
    ],
    linesEn: [
      '"I threw down my helm when the General and Iron Executioner ordered fire on civilians. Strike fast and keep moving!"',
    ],
  },
  medecin_itinerant: {
    speakerFr: 'Le Médecin Itinérant',
    speakerEn: 'The Traveling Physician',
    roleFr: 'Guérisseur du front',
    roleEn: 'Frontline Healer',
    portraitColor: '#2dd4bf',
    linesFr: [
      '« Concentre ton Âme [F] dès que tu trouves une accalmie. Le souffle est ton meilleur rempart contre le fer du Bourreau. »',
    ],
    linesEn: [
      '"Focus your Soul [F] whenever you find a breathing window. Inner breath is your best shield against the Executioner’s iron."',
    ],
  },
  prisonnier: {
    speakerFr: 'Le Prisonnier',
    speakerEn: 'The Prisoner',
    roleFr: 'Captif militaire',
    roleEn: 'Military Captive',
    portraitColor: '#94a3b8',
    linesFr: [
      '« Au-delà de la frontière se dressent les sommets glacés et la Tempête… Personne n’en est revenu. »',
    ],
    linesEn: [
      '"Beyond the border rise the frozen peaks and the Summit Storm… No soul has returned from them."',
    ],
  },
  guide_montagnes: {
    speakerFr: 'Le Guide des Montagnes',
    speakerEn: 'The Mountain Guide',
    roleFr: 'Éclaireur de l’Atlas',
    roleEn: 'Atlas Pathfinder',
    portraitColor: '#f59e0b',
    linesFr: [
      '« Utilise les cloches de quartz et les murs rocheux pour grimper vers les sommets. Les vents là-haut caches les Ailes du Sirocco ! »',
    ],
    linesEn: [
      '"Use the quartz bells and cliff walls to climb toward the peaks. Those winds hide the Sirocco Wings!"',
    ],
  },

  // === ACTE I : ZONE 7 — LA TEMPÊTE DES SOMMETS ===
  ermite_montagnes: {
    speakerFr: 'L’Ermite des Montagnes',
    speakerEn: 'The Mountain Hermit',
    roleFr: 'Sage des neiges',
    roleEn: 'Sage of the Snows',
    portraitColor: '#38bdf8',
    linesFr: [
      '« La Tempête des sommets n’est pas un simple ouragan : c’est une entité vivante née de l’orgueil des gouverneurs. »',
    ],
    linesEn: [
      '"The Summit Storm is no mere gale—it is a living tempest born from the governors’ arrogance."',
    ],
  },
  berger: {
    speakerFr: 'Le Berger',
    speakerEn: 'The Shepherd',
    roleFr: 'Gardien des troupeaux',
    roleEn: 'Highland Shepherd',
    portraitColor: '#d97706',
    linesFr: [
      '« Mes bêtes tremblent dès que rugit la crête. Quand tu auras vaincu la Tempête, redescends vers le Territoire du Ministre à l’est ! »',
    ],
    linesEn: [
      '"My flock trembles whenever the ridge roars. Once you tame the Storm, descend east toward the Minister’s Territory!"',
    ],
  },
  gardien_sanctuaire: {
    speakerFr: 'Le Gardien du Sanctuaire',
    speakerEn: 'The Sanctuary Keeper',
    roleFr: 'Veilleur d’altitude',
    roleEn: 'Summit Shrine Keeper',
    portraitColor: '#fbbf24',
    linesFr: [
      '« Un ancien sifflet capable d’éveiller le Lion de l’Atlas est gardé dans les terres du Ministre. Ne l’oublie pas ! »',
    ],
    linesEn: [
      '"An ancient whistle capable of summoning the Atlas Lion is kept in the Minister’s lands. Do not miss it!"',
    ],
  },

  // === ACTE I : ZONE 8 — LE TERRITOIRE DU MINISTRE ===
  conseiller: {
    speakerFr: 'Le Conseiller',
    speakerEn: 'The Counselor',
    roleFr: 'Lettré du cabinet',
    roleEn: 'Cabinet Scholar',
    portraitColor: '#a78bfa',
    linesFr: [
      '« Le Ministre signe tout ce que lui dicte le Gouverneur cramoisi, tout en cachant l’Ancien Sifflet du Lion dans son coffre. »',
    ],
    linesEn: [
      '"The Minister signs whatever the Crimson Governor dictates while locking away the Ancient Lion Whistle."',
    ],
  },
  serviteur_palais: {
    speakerFr: 'Le Serviteur du Palais',
    speakerEn: 'The Palace Servant',
    roleFr: 'Domestique du domaine',
    roleEn: 'Estate Attendant',
    portraitColor: '#cbd5e1',
    linesFr: [
      '« Chut… Le sol s’affaisse parfois sous les pas. Les jardins et les couloirs regorgent de gardes dorés. »',
    ],
    linesEn: [
      '"Hush… Gold sentinels patrol every hall of the estate. Stay light on your feet."',
    ],
  },
  espion_repenti: {
    speakerFr: 'L’Espion Repenti',
    speakerEn: 'The Repentant Spy',
    roleFr: 'Ancien agent double',
    roleEn: 'Former Double Agent',
    portraitColor: '#34d399',
    linesFr: [
      '« Je te révèle la faiblesse du Gouverneur cramoisi : saute par-dessus ses ondes de choc et contre-attaque dans son dos ! »',
    ],
    linesEn: [
      '"Here is the Crimson Governor’s flaw: leap over his ground shockwaves and strike his exposed back!"',
    ],
  },
  jardinier: {
    speakerFr: 'Le Jardinier',
    speakerEn: 'The Gardener',
    roleFr: 'Tailleur d’oliviers',
    roleEn: 'Olive Keeper',
    portraitColor: '#2dd4bf',
    linesFr: [
      '« Même les rosiers de la résidence saignent sous l’ombre cramoisie. Libère-nous, Ziad. »',
    ],
    linesEn: [
      '"Even the rose bushes bleed under the crimson shadow. Free us, Ziad."',
    ],
  },

  // === ACTE I : ZONE 9 — FORTERESSE DU GOUVERNEUR CRAMOISI ===
  prisonnier_politique: {
    speakerFr: 'Le Prisonnier Politique',
    speakerEn: 'The Political Prisoner',
    roleFr: 'Voix bâillonnée',
    roleEn: 'Silenced Dissident',
    portraitColor: '#f43f5e',
    linesFr: [
      '« J’ai osé parler d’égalité devant la forteresse. Quand le Gouverneur cramoisi tombera, toute la route vers la Capitale Administrative s’ouvrira ! »',
    ],
    linesEn: [
      '"I dared speak of justice before the fortress. When the Crimson Governor falls, the road to the Administrative Capital will open!"',
    ],
  },
  messager_gouverneur: {
    speakerFr: 'Le Messager du Gouverneur',
    speakerEn: 'The Governor’s Envoy',
    roleFr: 'Émissaire tremblant',
    roleEn: 'Trembling Envoy',
    portraitColor: '#d97706',
    linesFr: [
      '« Le Gouverneur cramoisi est dans la salle du trône… Sa hallebarde a fendu des boucliers plus épais que le tien. »',
    ],
    linesEn: [
      '"The Crimson Governor waits in the hall… His halberd has split thicker shields than yours."',
    ],
  },
  vieux_garde: {
    speakerFr: 'Le Vieux Garde',
    speakerEn: 'The Old Guard',
    roleFr: 'Vétéran de la forteresse',
    roleEn: 'Fortress Veteran',
    portraitColor: '#64748b',
    linesFr: [
      '« Autrefois je croyais servir l’ordre. Aujourd’hui je ne vois qu’une cage. Repose-toi au banc avant d’affronter le tyran. »',
    ],
    linesEn: [
      '"Once I thought I served order. Today I see only a cage. Rest at the bench before challenging the tyrant."',
    ],
  },
  marchand_clandestin: {
    speakerFr: 'Le Marchand Clandestin',
    speakerEn: 'The Clandestine Merchant',
    roleFr: 'Contrebandier de la forteresse',
    roleEn: 'Fortress Smuggler',
    portraitColor: '#fbbf24',
    linesFr: [
      '« Dernier ravitaillement avant le Gouverneur cramoisi ! Fais le plein ! »',
    ],
    linesEn: [
      '"Last supply stop before the Crimson Governor! Stock up!"',
    ],
    onFinishAction: 'open_shop',
  },

  // === ACTE II : ZONE 1 — LA ROUTE VERS LA CAPITALE ===
  voyageur: {
    speakerFr: 'Le Voyageur',
    speakerEn: 'The Wayfarer',
    roleFr: 'Pèlerin des routes',
    roleEn: 'Road Pilgrim',
    portraitColor: '#94a3b8',
    linesFr: [
      '« Tu as renversé le Gouverneur cramoisi ? Alors le Faux Président tremble déjà derrière ses murailles administratives. »',
    ],
    linesEn: [
      '"You toppled the Crimson Governor? Then Le Faux Président already trembles behind his bureaucratic walls."',
    ],
  },
  guide: {
    speakerFr: 'Le Guide',
    speakerEn: 'The Guide',
    roleFr: 'Éclaireur de l’Acte II',
    roleEn: 'Act II Guide',
    portraitColor: '#f59e0b',
    linesFr: [
      '« Plus loin s’étend la Capitale Administrative : une cité de lois absurdes, de censeurs et d’espions. »',
    ],
    linesEn: [
      '"Ahead lies the Administrative Capital: a city of twisted decrees, censors, and spies."',
    ],
  },
  cavalier: {
    speakerFr: 'Le Cavalier',
    speakerEn: 'The Rider',
    roleFr: 'Maître équestre',
    roleEn: 'Equestrian Master',
    portraitColor: '#38bdf8',
    portraitUrl: PORTRAITS.burak,
    linesFr: [
      '« Ton cheval arabe a parcouru bien du chemin ! Je renforce ses harnais pour qu’il galope encore plus vite à travers le Maghreb. »',
    ],
    linesEn: [
      '"Your Arabian steed has come far! I shall tighten its harness so it gallops swifter across the Maghreb."',
    ],
  },

  // === ACTE II : ZONE 2 — LA CAPITALE ADMINISTRATIVE ===
  cartographe_royal: {
    speakerFr: 'Le Cartographe Royal',
    speakerEn: 'The Royal Cartographer',
    roleFr: 'Géographe de la Capitale',
    roleEn: 'Capital Geographer',
    portraitColor: '#38bdf8',
    linesFr: [
      '« Prends ces relevés secrets de la Capitale et du Palais Royal ! Ta carte [M] en sera illuminée. »',
    ],
    linesEn: [
      '"Take these secret blueprints of the Capital and Royal Palace! Your map [M] is now updated."',
    ],
    onFinishAction: 'reveal_map',
  },
  journaliste: {
    speakerFr: 'Le Journaliste',
    speakerEn: 'The Journalist',
    roleFr: 'Chroniqueur indépendant',
    roleEn: 'Independent Reporter',
    portraitColor: '#fbbf24',
    linesFr: [
      '« Le Diplomate négocie le silence des nations voisines à coups d’or. Si tu le démasques, nous publierons la vérité ! »',
    ],
    linesEn: [
      '"The Diplomat buys the silence of neighboring lands with gold. Unmask him, and we print the truth!"',
    ],
  },
  fonctionnaire: {
    speakerFr: 'Le Fonctionnaire',
    speakerEn: 'The Civil Servant',
    roleFr: 'Employé désabusé',
    roleEn: 'Weary Clerk',
    portraitColor: '#94a3b8',
    linesFr: [
      '« Formulaire 44-B, tampon rouge, signature du Grand Censeur… Personne ne sait même plus pourquoi nous obéissons. »',
    ],
    linesEn: [
      '"Form 44-B, crimson stamp, Grand Censor’s seal… Nobody even remembers why we obey anymore."',
    ],
  },
  marchand_capitale: {
    speakerFr: 'Le Marchand de la Capitale',
    speakerEn: 'The Capital Merchant',
    roleFr: 'Négociant de luxe',
    roleEn: 'Luxury Merchant',
    portraitColor: '#f59e0b',
    linesFr: [
      '« Ici, tout a un prix — même l’âme. Jette un œil à mes marchandises royales ! »',
    ],
    linesEn: [
      '"Here everything has a price—even soul vessels. Browse my royal stock!"',
    ],
    onFinishAction: 'open_shop',
  },
  resistant: {
    speakerFr: 'Le Résistant',
    speakerEn: 'The Resistance Fighter',
    roleFr: 'Combattant clandestin',
    roleEn: 'Underground Rebel',
    portraitColor: '#ef4444',
    linesFr: [
      '« Le réseau attend ton signal, Ziad. Quand tu perceras le Quartier Gouvernemental, le soulèvement embrasera les jardins royaux ! »',
    ],
    linesEn: [
      '"Our cell awaits your signal, Ziad. Once you breach the Government Quarter, the uprising will sweep the Royal Gardens!"',
    ],
  },

  // === ACTE II : ZONE 3 — LE QUARTIER GOUVERNEMENTAL ===
  ancien_fonctionnaire: {
    speakerFr: 'L’Ancien Fonctionnaire',
    speakerEn: 'The Former Official',
    roleFr: 'Retraité de l’ombre',
    roleEn: 'Retired Insider',
    portraitColor: '#94a3b8',
    linesFr: [
      '« Trois gardiens tiennent ce quartier : Le Surveillant, Le Grand Censeur et L’Espion. Chacun défend une serrure du pouvoir. »',
    ],
    linesEn: [
      '"Three wardens hold this quarter: The Overseer, The Grand Censor, and The Spy. Each guards a lock of power."',
    ],
  },
  informateur: {
    speakerFr: 'L’Informateur',
    speakerEn: 'The Informant',
    roleFr: 'Murmure des ruelles',
    roleEn: 'Alley Whisperer',
    portraitColor: '#38bdf8',
    linesFr: [
      '« L’Espion frappe depuis les ombres et se téléporte, mais un bon Plongeon ou un coup vers le haut le brise net. »',
    ],
    linesEn: [
      '"The Spy strikes from shadows, yet a well-timed Dive or upward slash shatters his illusion."',
    ],
  },
  journaliste_censure: {
    speakerFr: 'Le Journaliste Censuré',
    speakerEn: 'The Censored Journalist',
    roleFr: 'Plume interdite',
    roleEn: 'Banned Writer',
    portraitColor: '#f43f5e',
    linesFr: [
      '« Le Grand Censeur a brûlé mes cahiers, mais il n’a pas brûlé ma mémoire. Abats-le pour nous rendre la parole ! »',
    ],
    linesEn: [
      '"The Grand Censor burned my notebooks, yet never burned my memory. Bring him down to restore our voice!"',
    ],
  },
  bibliothecaire: {
    speakerFr: 'Le Bibliothécaire',
    speakerEn: 'The Librarian',
    roleFr: 'Gardien des livres scellés',
    roleEn: 'Sealed-Book Keeper',
    portraitColor: '#a78bfa',
    linesFr: [
      '« Dans les souterrains sous les Jardins Royaux dorment des chapitres entiers sur les origines du Faux Président… »',
    ],
    linesEn: [
      '"In the Underground beneath the Royal Gardens sleep whole chapters about Le Faux Président’s true origins…"',
    ],
  },

  // === ACTE II : ZONE 4 — LES JARDINS ROYAUX ===
  jardinier_royal: {
    speakerFr: 'Le Jardinier Royal',
    speakerEn: 'The Royal Gardener',
    roleFr: 'Intendant des bassins',
    roleEn: 'Royal Groundsman',
    portraitColor: '#2dd4bf',
    linesFr: [
      '« Le Capitaine des jardins traite ces allées de zellige comme un champ de bataille. Prends garde à ses lances ! »',
    ],
    linesEn: [
      '"The Garden Captain treats these zellige walkways like a warzone. Beware his lunging spears!"',
    ],
  },
  gardienne_jardins: {
    speakerFr: 'La Gardienne des Jardins',
    speakerEn: 'The Garden Guardian',
    roleFr: 'Protectrice botanique',
    roleEn: 'Botanical Warden',
    portraitColor: '#34d399',
    linesFr: [
      '« Les fleurs de menthe et de jasmin nourrissent l’Âme des justes. Que ton cœur demeure pur dans les Souterrains ! »',
    ],
    linesEn: [
      '"Mint and jasmine nourish the Soul of the righteous. Keep your heart steady when descending Underground!"',
    ],
  },
  ancien_serviteur: {
    speakerFr: 'L’Ancien Serviteur',
    speakerEn: 'The Old Servant',
    roleFr: 'Vétéran de la cour',
    roleEn: 'Court Elder',
    portraitColor: '#cbd5e1',
    linesFr: [
      '« Sous les fontaines se trouve la trappe menant aux Souterrains où l’Inquisiteur et le Prêtre font régner la peur. »',
    ],
    linesEn: [
      '"Beneath the fountains lies the passage to the Underground where the Inquisitor and Priest rule through fear."',
    ],
  },
  botaniste: {
    speakerFr: 'Le Botaniste',
    speakerEn: 'The Botanist',
    roleFr: 'Herboriste royal',
    roleEn: 'Royal Herbalist',
    portraitColor: '#5eead4',
    linesFr: [
      '« J’ai distillé une essence qui rend les soins plus doux. N’oublie jamais ton Focus quand le combat s’éternise. »',
    ],
    linesEn: [
      '"I distilled an essence that steadies healing. Never forget your Focus when battles drag on."',
    ],
  },

  // === ACTE II : ZONE 5 — LES SOUTERRAINS ===
  prisonnier_mysterieux: {
    speakerFr: 'Le Prisonnier Mystérieux',
    speakerEn: 'The Mysterious Prisoner',
    roleFr: 'Voix derrière les barreaux',
    roleEn: 'Voice Behind Bars',
    portraitColor: '#a78bfa',
    linesFr: [
      '« Qui je suis n’a plus d’importance… Mais sache que le Faux Président porte un masque d’or pour cacher qu’il n’a jamais reçu l’allégeance du Maghreb. »',
    ],
    linesEn: [
      '"Who I am no longer matters… Yet know that Le Faux Président wears a gold mask to hide that he never held the Maghreb’s true allegiance."',
    ],
  },
  vieux_gardien: {
    speakerFr: 'Le Vieux Gardien',
    speakerEn: 'The Old Warden',
    roleFr: 'Geôlier fatigué',
    roleEn: 'Weary Jailer',
    portraitColor: '#64748b',
    linesFr: [
      '« L’Inquisiteur et le Prêtre ne dorment jamais. Si tu les vaincs, tu obtiendras le Voile d’Ombre pour traverser les défenses du Palais Royal ! »',
    ],
    linesEn: [
      '"The Inquisitor and Priest never sleep. Vanquish them to claim the Shadow Veil and pierce the Royal Palace!"',
    ],
  },
  erudit: {
    speakerFr: 'L’Érudit',
    speakerEn: 'The Scholar',
    roleFr: 'Historien clandestin',
    roleEn: 'Underground Historian',
    portraitColor: '#38bdf8',
    linesFr: [
      '« Au-delà du Palais Royal s’étendent les Terres Voisines : Algérie, Tunisie, Libye… et l’ultime Voie vers la Gloire. »',
    ],
    linesEn: [
      '"Beyond the Royal Palace stretch the Neighboring Lands: Algeria, Tunisia, Libya… and the ultimate Road to Glory."',
    ],
  },
  marchand_souterrain: {
    speakerFr: 'Le Marchand Souterrain',
    speakerEn: 'The Underground Merchant',
    roleFr: 'Vendeur des catacombes',
    roleEn: 'Catacomb Trader',
    portraitColor: '#fbbf24',
    linesFr: [
      '« Même dans les geôles les plus profondes, on peut commercer. Que veux-tu acheter ? »',
    ],
    linesEn: [
      '"Even in the deepest catacombs, trade survives. What do you seek?"',
    ],
    onFinishAction: 'open_shop',
  },

  // === ACTE II : ZONE 6 — LE PALAIS ROYAL ===
  conseiller_royal: {
    speakerFr: 'Le Conseiller Royal',
    speakerEn: 'The Royal Advisor',
    roleFr: 'Dignitaire du palais',
    roleEn: 'Palace Dignitary',
    portraitColor: '#fbbf24',
    linesFr: [
      '« L’Aristocrate, le Corrupteur, le Seigneur de guerre et le Maire souverain forment le carré d’acier qui protège le trône. »',
    ],
    linesEn: [
      '"The Aristocrat, the Corruptor, the Warlord, and the Sovereign Mayor form the iron square guarding the throne."',
    ],
  },
  garde_royal: {
    speakerFr: 'Le Garde Royal',
    speakerEn: 'The Royal Guard',
    roleFr: 'Sentinelle du palais',
    roleEn: 'Palace Sentinel',
    portraitColor: '#cbd5e1',
    linesFr: [
      '« Tu as percé jusqu’ici, Ziad ? Alors prouve que ta lame vaut mieux que tous les titres dorés de cette cour. »',
    ],
    linesEn: [
      '"You pierced this far, Ziad? Then prove your blade outweighs every gilded title in this court."',
    ],
  },
  prisonnier_sang_royal: {
    speakerFr: 'Le Prisonnier de Sang Royal',
    speakerEn: 'The Royal-Blooded Prisoner',
    roleFr: 'Héritier déchu',
    roleEn: 'Deposed Heir',
    portraitColor: '#c084fc',
    linesFr: [
      '« Le Faux Président m’a jeté aux oubliettes pour usurper la couronne. Prends mon serment : brise son trône une bonne fois pour toutes ! »',
    ],
    linesEn: [
      '"Le Faux Président cast me into darkness to steal the crown. Take my oath: shatter his throne once and for all!"',
    ],
  },

  // === ACTE II : ZONE 7 — LA FORTERESSE DU TRÔNE ===
  dernier_conseiller: {
    speakerFr: 'Le Dernier Conseiller',
    speakerEn: 'The Last Advisor',
    roleFr: 'Témoin du trône',
    roleEn: 'Throne Witness',
    portraitColor: '#fbbf24',
    linesFr: [
      '« Tous les autres ont fui. Il ne reste que le Faux Président derrière cette porte… Que le rugissement du Lion guide ta main ! »',
    ],
    linesEn: [
      '"All others have fled. Only Le Faux Président remains behind this door… May the Lion’s roar guide your hand!"',
    ],
  },
  gardien_trone: {
    speakerFr: 'Le Gardien du Trône',
    speakerEn: 'The Throne Guardian',
    roleFr: 'Ancien veilleur royal',
    roleEn: 'Elder Throne Warden',
    portraitColor: '#2dd4bf',
    linesFr: [
      '« Si tu triomphes du Faux Président, les frontières du Maghreb s’ouvriront à toi pour l’Acte III. »',
    ],
    linesEn: [
      '"If you defeat Le Faux Président, the borders of the Maghreb will open to you for Act III."',
    ],
  },

  // === ACTE III : ZONE 1 — LA FRONTIÈRE ALGÉRIENNE ===
  guide_desert: {
    speakerFr: 'Le Guide du Désert',
    speakerEn: 'The Desert Guide',
    roleFr: 'Nomade des ergs',
    roleEn: 'Erg Pathfinder',
    portraitColor: '#f59e0b',
    linesFr: [
      '« Bienvenue aux confins orientaux, voyageur du Maroc. Au-delà des dunes t’attend le Président algérien. »',
    ],
    linesEn: [
      '"Welcome to the eastern sands, traveler of Morocco. Beyond the dunes awaits the Algerian President."',
    ],
  },
  marchand_nomade: {
    speakerFr: 'Le Marchand Nomade',
    speakerEn: 'The Nomad Merchant',
    roleFr: 'Caravanier du Sahara',
    roleEn: 'Saharan Caravan Trader',
    portraitColor: '#fbbf24',
    linesFr: [
      '« Mes dromadaires transportent des reliques venues de tout le Maghreb. Regarde mes marchandises ! »',
    ],
    linesEn: [
      '"My camels haul relics from across the Maghreb. Take a look at my wares!"',
    ],
    onFinishAction: 'open_shop',
  },
  combattant_independant: {
    speakerFr: 'Le Combattant Indépendant',
    speakerEn: 'The Independent Fighter',
    roleFr: 'Guerrier libre',
    roleEn: 'Free Warrior',
    portraitColor: '#34d399',
    linesFr: [
      '« Les peuples frères partagent le même combat contre l’oppression. Salut à toi, Ziad ! »',
    ],
    linesEn: [
      '"Sister nations share the same fight against tyranny. Salute to you, Ziad!"',
    ],
  },
  ancien: {
    speakerFr: 'L’Ancien',
    speakerEn: 'The Elder',
    roleFr: 'Patriarche de la frontière',
    roleEn: 'Border Patriarch',
    portraitColor: '#cbd5e1',
    linesFr: [
      '« N’oublie pas d’invoquer ton Lion [V] si le combat devient féroce. L’écho du sifflet traverse même les tempêtes de sable. »',
    ],
    linesEn: [
      '"Remember to summon your Lion [V] when battle turns fierce. That whistle pierces even sandstorms."',
    ],
  },

  // === ACTE III : ZONE 2 — LE ROYAUME TUNISIEN ===
  marchand_medina: {
    speakerFr: 'Le Marchand de la Médina',
    speakerEn: 'The Medina Merchant',
    roleFr: 'Artisan tunisien',
    roleEn: 'Tunisian Artisan',
    portraitColor: '#2dd4bf',
    linesFr: [
      '« Sous les arches blanches et bleues, les lanternes chantent encore. Prends ce qui t’est utile pour affronter le Président tunisien ! »',
    ],
    linesEn: [
      '"Beneath white and blue arches, lanterns still sing. Take whatever helps you face the Tunisian President!"',
    ],
    onFinishAction: 'open_shop',
  },
  archiviste: {
    speakerFr: 'L’Archiviste',
    speakerEn: 'The Archivist',
    roleFr: 'Scribe de Carthage',
    roleEn: 'Scribe of Carthage',
    portraitColor: '#38bdf8',
    linesFr: [
      '« Nos chroniques parlent d’une Ombre Éternelle qui guette au bout du Chemin vers la Gloire. Seuls les plus agiles franchissent son sentier d’épines. »',
    ],
    linesEn: [
      '"Our chronicles tell of an Eternal Shadow waiting at the end of the Road to Glory. Only the swiftest cross its path of thorns."',
    ],
  },
  marin: {
    speakerFr: 'Le Marin',
    speakerEn: 'The Sailor',
    roleFr: 'Navigateur méditerranéen',
    roleEn: 'Mediterranean Sailor',
    portraitColor: '#60a5fa',
    linesFr: [
      '« J’ai navigué de Tanger jusqu’à Tunis. Ton histoire fait déjà le tour des ports ! »',
    ],
    linesEn: [
      '"I sailed from Tangier to Tunis. Every harbor already whispers your legend!"',
    ],
  },

  // === ACTE III : ZONE 3 — LES TERRES DÉSOLÉES DE LIBYE ===
  survivant: {
    speakerFr: 'Le Survivant',
    speakerEn: 'The Survivor',
    roleFr: 'Veilleur des ruines',
    roleEn: 'Ruins Survivor',
    portraitColor: '#f43f5e',
    linesFr: [
      '« Ces ruines antiques ont vu passer trop de guerres. Abats le Président libyen pour ouvrir l’accès au Chemin vers la Gloire ! »',
    ],
    linesEn: [
      '"These ancient ruins witnessed too many wars. Defeat the Libyan President to unlock the Road to Glory!"',
    ],
  },
  vieux_nomade: {
    speakerFr: 'Le Vieux Nomade',
    speakerEn: 'The Old Nomad',
    roleFr: 'Sage des dunes noires',
    roleEn: 'Black-Dune Sage',
    portraitColor: '#fbbf24',
    linesFr: [
      '« Au-delà de ce désert commence l’épreuve suprême : un sentier suspendu au-dessus du néant où seul le pogo parfait te sauvera. »',
    ],
    linesEn: [
      '"Beyond this desert begins the supreme trial: a path suspended over the void where only flawless pogo saves you."',
    ],
  },
  marchand_libye: {
    speakerFr: 'Le Marchand',
    speakerEn: 'The Merchant',
    roleFr: 'Dernier négociant du Maghreb',
    roleEn: 'Final Maghreb Trader',
    portraitColor: '#f59e0b',
    linesFr: [
      '« Voici mon dernier étal avant l’épreuve finale ! Prépare tes charmes au banc juste après ! »',
    ],
    linesEn: [
      '"Here is my final stall before the final trial! Ready your charms at the bench ahead!"',
    ],
    onFinishAction: 'open_shop',
  },
  gardien_ruines: {
    speakerFr: 'Le Gardien des Ruines',
    speakerEn: 'The Ruins Guardian',
    roleFr: 'Sentinelle millénaire',
    roleEn: 'Millennial Sentinel',
    portraitColor: '#a78bfa',
    linesFr: [
      '« Quand tomberont les trois souverains des Terres Voisines, la porte vers le Chemin vers la Gloire s’ouvrira grande. »',
    ],
    linesEn: [
      '"When the neighboring sovereigns fall, the gate toward the Road to Glory shall open wide."',
    ],
  },

  // === ACTE III : ZONE 4 — LE CHEMIN VERS LA GLOIRE ===
  personnage_mysterieux: {
    speakerFr: 'La Silhouette Voilée',
    speakerEn: 'The Veiled Figure',
    roleFr: 'Apparition avant le Dernier Défi',
    roleEn: 'Apparition Before the Final Trial',
    portraitColor: '#c084fc',
    portraitUrl: PORTRAITS.asad,
    linesFr: [
      '« Tu as traversé le Sentier de la Souffrance, Ziad… Du quartier de ton enfance jusqu’aux confins du Maghreb, jamais ta lame n’a fléchi. »',
      '« Devant toi se dresse L’Ombre Éternelle : le reflet de toutes les tyrannies vaincues. Fais rugir le Lion et écris ta gloire ! »',
    ],
    linesEn: [
      '"You crossed the Path of Pain, Ziad… From your childhood district to the edge of the Maghreb, your blade never wavered."',
      '"Before you stands The Eternal Shadow: the reflection of every defeated tyranny. Sound the Lion’s roar and claim your glory!"',
    ],
  },
};

const H = (name: string) => `/assets/characters/heroes/${name}.jpg`;
const N = (name: string) => `/assets/characters/npcs/${name}.jpg`;

export const NPC_PORTRAIT_URLS: Record<string, string> = {
  marchand_ambulant: N('merchant'),
  cheval_arabe: H('horse'),
  vieux_voyageur: N('elder'),
  habitants_quartier: N('woman'),
  marchand_souk: N('merchant'),
  conteur: N('musician'),
  prisonnier_libere: N('beggar'),
  gardien_porte: N('guard'),
  commercant_ruine: N('beggar'),
  comptable: N('scholar'),
  collecteur_repenti: N('acolyte'),
  marchande_ambulante: N('woman'),
  greffier: N('scholar'),
  ancien_prisonnier: N('beggar'),
  temoin: N('child'),
  gardien_archives: N('scholar'),
  cartographe: N('artist'),
  marchand_cartes: N('merchant'),
  forgeron: N('blacksmith'),
  messager: N('diplomat'),
  soldat_deserteur: N('soldier'),
  medecin_itinerant: N('healer'),
  prisonnier: N('beggar'),
  guide_montagnes: N('hunter'),
  ermite_montagnes: N('priest'),
  berger: N('farmer'),
  gardien_sanctuaire: N('acolyte'),
  conseiller: N('noble'),
  serviteur_palais: N('acolyte'),
  espion_repenti: N('spy'),
  jardinier: N('farmer'),
  prisonnier_politique: N('rebel'),
  messager_gouverneur: N('diplomat'),
  vieux_garde: N('guard_captain'),
  marchand_clandestin: N('merchant'),
  voyageur: N('hunter'),
  guide: H('loyal_companion'),
  cavalier: H('horse'),
  cartographe_royal: N('scholar'),
  journaliste: N('artist'),
  fonctionnaire: N('scholar'),
  marchand_capitale: N('merchant'),
  resistant: N('rebel'),
  ancien_fonctionnaire: N('elder'),
  informateur: N('spy'),
  journaliste_censure: N('rebel'),
  bibliothecaire: N('scholar'),
  jardinier_royal: N('farmer'),
  gardienne_jardins: N('dancer'),
  ancien_serviteur: N('elder'),
  botaniste: N('healer'),
  prisonnier_mysterieux: H('loyal_companion'),
  vieux_gardien: N('guard'),
  erudit: N('scholar'),
  marchand_souterrain: N('merchant'),
  conseiller_royal: N('noble'),
  garde_royal: N('soldier_elite'),
  prisonnier_sang_royal: N('noble'),
  dernier_conseiller: N('elder'),
  gardien_trone: N('guard_captain'),
  guide_desert: H('camel'),
  marchand_nomade: H('camel'),
  combattant_independant: N('rebel'),
  ancien: N('elder'),
  marchand_medina: N('merchant'),
  archiviste: N('scholar'),
  marin: N('fisherman'),
  survivant: N('soldier'),
  vieux_nomade: N('elder'),
  marchand_libye: N('merchant'),
  gardien_ruines: N('priest'),
  personnage_mysterieux: H('loyal_companion'),
};

export const NPC_DIALOGUES: Record<string, NpcSpec> = Object.fromEntries(
  Object.entries(RAW_NPC_DIALOGUES).map(([key, spec]) => [
    key,
    {
      ...spec,
      portraitUrl: NPC_PORTRAIT_URLS[key] || spec.portraitUrl || N('scholar'),
    },
  ])
);
