/* Satzkreis: the built-in everyday sentences, each walked round the whole circle.
   steps: CODE: [cue, [accepted answers, the first one is shown], English]
   Codes (ring): ADJ 1 · FUT 2 · MOD 2 · VERG 3 · KONJ 4 · NS 5 · ZU 6 · PASS 7 · IR 8 */
const SATZKREIS = [
  { id: "k1", de: "Ich kaufe heute ein neues Fahrrad.", en: "I'm buying a new bike today.", steps: {
    ADJ: ["billig", ["Ich kaufe heute ein billiges Fahrrad."], "I'm buying a cheap bike today."],
    FUT: ["", ["Ich werde heute ein neues Fahrrad kaufen."], "I will buy a new bike today."],
    MOD: ["müssen", ["Ich muss heute ein neues Fahrrad kaufen."], "I have to buy a new bike today."],
    VERG: ["gestern", ["Ich habe gestern ein neues Fahrrad gekauft.", "Gestern habe ich ein neues Fahrrad gekauft."], "I bought a new bike yesterday."],
    KONJ: ["", ["Ich würde heute gern ein neues Fahrrad kaufen.", "Ich würde heute ein neues Fahrrad kaufen.", "Ich würde gern heute ein neues Fahrrad kaufen."], "I would like to buy a new bike today."],
    NS: ["Ich glaube, dass", ["Ich glaube, dass ich heute ein neues Fahrrad kaufe."], "I think I'm buying a new bike today."],
    ZU: ["Ich habe vor,", ["Ich habe vor, heute ein neues Fahrrad zu kaufen."], "I'm planning to buy a new bike today."],
    PASS: ["", ["Heute wird ein neues Fahrrad gekauft.", "Ein neues Fahrrad wird heute gekauft."], "A new bike is being bought today."],
    IR: ["Er sagt,", ["Er sagt, er kaufe heute ein neues Fahrrad.", "Er sagt, dass er heute ein neues Fahrrad kauft.", "Er sagt, er kauft heute ein neues Fahrrad."], "He says he's buying a new bike today."]
  } },
  { id: "k2", de: "Ich trinke am Morgen einen starken Kaffee.", en: "I drink a strong coffee in the morning.", steps: {
    ADJ: ["heiß", ["Ich trinke am Morgen einen heißen Kaffee."], "I drink a hot coffee in the morning."],
    FUT: ["", ["Ich werde am Morgen einen starken Kaffee trinken."], "I will drink a strong coffee in the morning."],
    MOD: ["möchten", ["Ich möchte am Morgen einen starken Kaffee trinken."], "I'd like to drink a strong coffee in the morning."],
    VERG: ["heute Morgen", ["Ich habe heute Morgen einen starken Kaffee getrunken.", "Heute Morgen habe ich einen starken Kaffee getrunken."], "I drank a strong coffee this morning."],
    KONJ: ["", ["Ich würde am Morgen gern einen starken Kaffee trinken.", "Ich würde am Morgen einen starken Kaffee trinken."], "I would like to drink a strong coffee in the morning."],
    NS: ["Weil ich müde bin,", ["Weil ich müde bin, trinke ich am Morgen einen starken Kaffee."], "Because I'm tired, I drink a strong coffee in the morning."],
    ZU: ["Es ist wichtig,", ["Es ist wichtig, am Morgen einen starken Kaffee zu trinken."], "It's important to drink a strong coffee in the morning."],
    PASS: ["", ["Am Morgen wird ein starker Kaffee getrunken.", "Ein starker Kaffee wird am Morgen getrunken."], "A strong coffee is drunk in the morning."],
    IR: ["Er sagt,", ["Er sagt, er trinke am Morgen einen starken Kaffee.", "Er sagt, dass er am Morgen einen starken Kaffee trinkt.", "Er sagt, er trinkt am Morgen einen starken Kaffee."], "He says he drinks a strong coffee in the morning."]
  } },
  { id: "k3", de: "Wir kochen am Abend eine scharfe Suppe.", en: "We're cooking a spicy soup this evening.", steps: {
    ADJ: ["warm", ["Wir kochen am Abend eine warme Suppe."], "We're cooking a warm soup this evening."],
    FUT: ["", ["Wir werden am Abend eine scharfe Suppe kochen."], "We will cook a spicy soup this evening."],
    MOD: ["wollen", ["Wir wollen am Abend eine scharfe Suppe kochen."], "We want to cook a spicy soup this evening."],
    VERG: ["gestern Abend", ["Wir haben gestern Abend eine scharfe Suppe gekocht.", "Gestern Abend haben wir eine scharfe Suppe gekocht."], "We cooked a spicy soup yesterday evening."],
    KONJ: ["", ["Wir würden am Abend gern eine scharfe Suppe kochen.", "Wir würden am Abend eine scharfe Suppe kochen."], "We would like to cook a spicy soup this evening."],
    NS: ["Es ist schön, wenn", ["Es ist schön, wenn wir am Abend eine scharfe Suppe kochen."], "It's nice when we cook a spicy soup in the evening."],
    ZU: ["Wir planen,", ["Wir planen, am Abend eine scharfe Suppe zu kochen."], "We're planning to cook a spicy soup this evening."],
    PASS: ["", ["Am Abend wird eine scharfe Suppe gekocht.", "Eine scharfe Suppe wird am Abend gekocht."], "A spicy soup is being cooked this evening."],
    IR: ["Sie sagen,", ["Sie sagen, dass sie am Abend eine scharfe Suppe kochen.", "Sie sagen, sie kochen am Abend eine scharfe Suppe.", "Sie sagen, sie würden am Abend eine scharfe Suppe kochen."], "They say they're cooking a spicy soup this evening."]
  } },
  { id: "k4", de: "Mein Bruder repariert morgen das alte Auto.", en: "My brother is repairing the old car tomorrow.", steps: {
    ADJ: ["kaputt", ["Mein Bruder repariert morgen das kaputte Auto."], "My brother is repairing the broken car tomorrow."],
    FUT: ["", ["Mein Bruder wird morgen das alte Auto reparieren."], "My brother will repair the old car tomorrow."],
    MOD: ["können", ["Mein Bruder kann morgen das alte Auto reparieren."], "My brother can repair the old car tomorrow."],
    VERG: ["gestern", ["Mein Bruder hat gestern das alte Auto repariert.", "Gestern hat mein Bruder das alte Auto repariert."], "My brother repaired the old car yesterday."],
    KONJ: ["", ["Mein Bruder würde morgen das alte Auto reparieren.", "Mein Bruder würde morgen gern das alte Auto reparieren."], "My brother would repair the old car tomorrow."],
    NS: ["Ich hoffe, dass", ["Ich hoffe, dass mein Bruder morgen das alte Auto repariert."], "I hope my brother repairs the old car tomorrow."],
    ZU: ["Mein Bruder versucht,", ["Mein Bruder versucht, morgen das alte Auto zu reparieren."], "My brother is trying to repair the old car tomorrow."],
    PASS: ["", ["Das alte Auto wird morgen repariert.", "Morgen wird das alte Auto repariert.", "Das alte Auto wird morgen von meinem Bruder repariert.", "Morgen wird das alte Auto von meinem Bruder repariert."], "The old car is being repaired tomorrow."],
    IR: ["Sie sagt,", ["Sie sagt, ihr Bruder repariere morgen das alte Auto.", "Sie sagt, dass ihr Bruder morgen das alte Auto repariert.", "Sie sagt, ihr Bruder repariert morgen das alte Auto."], "She says her brother is repairing the old car tomorrow."]
  } },
  { id: "k5", de: "Meine Schwester schreibt heute einen langen Brief.", en: "My sister is writing a long letter today.", steps: {
    ADJ: ["kurz", ["Meine Schwester schreibt heute einen kurzen Brief."], "My sister is writing a short letter today."],
    FUT: ["", ["Meine Schwester wird heute einen langen Brief schreiben."], "My sister will write a long letter today."],
    MOD: ["sollen", ["Meine Schwester soll heute einen langen Brief schreiben."], "My sister is supposed to write a long letter today."],
    VERG: ["letzte Woche", ["Meine Schwester hat letzte Woche einen langen Brief geschrieben.", "Letzte Woche hat meine Schwester einen langen Brief geschrieben."], "My sister wrote a long letter last week."],
    KONJ: ["", ["Meine Schwester würde heute einen langen Brief schreiben.", "Meine Schwester würde heute gern einen langen Brief schreiben."], "My sister would write a long letter today."],
    NS: ["Ich weiß, dass", ["Ich weiß, dass meine Schwester heute einen langen Brief schreibt."], "I know that my sister is writing a long letter today."],
    ZU: ["Meine Schwester hat keine Lust,", ["Meine Schwester hat keine Lust, heute einen langen Brief zu schreiben."], "My sister doesn't feel like writing a long letter today."],
    PASS: ["", ["Heute wird ein langer Brief geschrieben.", "Ein langer Brief wird heute geschrieben.", "Heute wird von meiner Schwester ein langer Brief geschrieben."], "A long letter is being written today."],
    IR: ["Er sagt,", ["Er sagt, seine Schwester schreibe heute einen langen Brief.", "Er sagt, dass seine Schwester heute einen langen Brief schreibt.", "Er sagt, seine Schwester schreibt heute einen langen Brief."], "He says his sister is writing a long letter today."]
  } },
  { id: "k6", de: "Wir besuchen am Wochenende unsere alten Freunde.", en: "We're visiting our old friends at the weekend.", steps: {
    ADJ: ["neu", ["Wir besuchen am Wochenende unsere neuen Freunde."], "We're visiting our new friends at the weekend."],
    FUT: ["", ["Wir werden am Wochenende unsere alten Freunde besuchen."], "We will visit our old friends at the weekend."],
    MOD: ["wollen", ["Wir wollen am Wochenende unsere alten Freunde besuchen."], "We want to visit our old friends at the weekend."],
    VERG: ["letztes Wochenende", ["Wir haben letztes Wochenende unsere alten Freunde besucht.", "Letztes Wochenende haben wir unsere alten Freunde besucht."], "We visited our old friends last weekend."],
    KONJ: ["", ["Wir würden am Wochenende gern unsere alten Freunde besuchen.", "Wir würden am Wochenende unsere alten Freunde besuchen."], "We would like to visit our old friends at the weekend."],
    NS: ["Wenn das Wetter gut ist,", ["Wenn das Wetter gut ist, besuchen wir am Wochenende unsere alten Freunde."], "If the weather is good, we'll visit our old friends at the weekend."],
    ZU: ["Wir freuen uns darauf,", ["Wir freuen uns darauf, am Wochenende unsere alten Freunde zu besuchen."], "We're looking forward to visiting our old friends at the weekend."],
    PASS: ["", ["Am Wochenende werden unsere alten Freunde besucht.", "Unsere alten Freunde werden am Wochenende besucht."], "Our old friends are being visited at the weekend."],
    IR: ["Sie sagen,", ["Sie sagen, dass sie am Wochenende ihre alten Freunde besuchen.", "Sie sagen, sie besuchen am Wochenende ihre alten Freunde.", "Sie sagen, sie würden am Wochenende ihre alten Freunde besuchen."], "They say they're visiting their old friends at the weekend."]
  } },
  { id: "k7", de: "Ich miete nächsten Monat eine große Wohnung.", en: "I'm renting a big flat next month.", steps: {
    ADJ: ["hell", ["Ich miete nächsten Monat eine helle Wohnung."], "I'm renting a bright flat next month."],
    FUT: ["", ["Ich werde nächsten Monat eine große Wohnung mieten."], "I will rent a big flat next month."],
    MOD: ["können", ["Ich kann nächsten Monat eine große Wohnung mieten."], "I can rent a big flat next month."],
    VERG: ["letzten Monat", ["Ich habe letzten Monat eine große Wohnung gemietet.", "Letzten Monat habe ich eine große Wohnung gemietet."], "I rented a big flat last month."],
    KONJ: ["", ["Ich würde nächsten Monat gern eine große Wohnung mieten.", "Ich würde nächsten Monat eine große Wohnung mieten."], "I would like to rent a big flat next month."],
    NS: ["Ich bin froh, dass", ["Ich bin froh, dass ich nächsten Monat eine große Wohnung miete."], "I'm glad that I'm renting a big flat next month."],
    ZU: ["Ich hoffe,", ["Ich hoffe, nächsten Monat eine große Wohnung zu mieten."], "I hope to rent a big flat next month."],
    PASS: ["", ["Nächsten Monat wird eine große Wohnung gemietet.", "Eine große Wohnung wird nächsten Monat gemietet."], "A big flat is being rented next month."],
    IR: ["Er sagt,", ["Er sagt, er miete nächsten Monat eine große Wohnung.", "Er sagt, dass er nächsten Monat eine große Wohnung mietet.", "Er sagt, er mietet nächsten Monat eine große Wohnung."], "He says he's renting a big flat next month."]
  } },
  { id: "k8", de: "Die Kinder essen am Nachmittag einen süßen Kuchen.", en: "The children are eating a sweet cake in the afternoon.", steps: {
    ADJ: ["frisch", ["Die Kinder essen am Nachmittag einen frischen Kuchen."], "The children are eating a fresh cake in the afternoon."],
    FUT: ["", ["Die Kinder werden am Nachmittag einen süßen Kuchen essen."], "The children will eat a sweet cake in the afternoon."],
    MOD: ["dürfen", ["Die Kinder dürfen am Nachmittag einen süßen Kuchen essen."], "The children are allowed to eat a sweet cake in the afternoon."],
    VERG: ["gestern Nachmittag", ["Die Kinder haben gestern Nachmittag einen süßen Kuchen gegessen.", "Gestern Nachmittag haben die Kinder einen süßen Kuchen gegessen."], "The children ate a sweet cake yesterday afternoon."],
    KONJ: ["", ["Die Kinder würden am Nachmittag gern einen süßen Kuchen essen.", "Die Kinder würden am Nachmittag einen süßen Kuchen essen."], "The children would like to eat a sweet cake in the afternoon."],
    NS: ["Ich glaube, dass", ["Ich glaube, dass die Kinder am Nachmittag einen süßen Kuchen essen."], "I think the children are eating a sweet cake in the afternoon."],
    ZU: ["Die Kinder freuen sich darauf,", ["Die Kinder freuen sich darauf, am Nachmittag einen süßen Kuchen zu essen."], "The children are looking forward to eating a sweet cake in the afternoon."],
    PASS: ["", ["Am Nachmittag wird ein süßer Kuchen gegessen.", "Ein süßer Kuchen wird am Nachmittag gegessen."], "A sweet cake is eaten in the afternoon."],
    IR: ["Sie sagt,", ["Sie sagt, dass die Kinder am Nachmittag einen süßen Kuchen essen.", "Sie sagt, die Kinder essen am Nachmittag einen süßen Kuchen.", "Sie sagt, die Kinder würden am Nachmittag einen süßen Kuchen essen."], "She says the children are eating a sweet cake in the afternoon."]
  } },
  { id: "k9", de: "Ich putze am Samstag die schmutzige Küche.", en: "I'm cleaning the dirty kitchen on Saturday.", steps: {
    ADJ: ["alt", ["Ich putze am Samstag die alte Küche."], "I'm cleaning the old kitchen on Saturday."],
    FUT: ["", ["Ich werde am Samstag die schmutzige Küche putzen."], "I will clean the dirty kitchen on Saturday."],
    MOD: ["müssen", ["Ich muss am Samstag die schmutzige Küche putzen."], "I have to clean the dirty kitchen on Saturday."],
    VERG: ["letzten Samstag", ["Ich habe letzten Samstag die schmutzige Küche geputzt.", "Letzten Samstag habe ich die schmutzige Küche geputzt."], "I cleaned the dirty kitchen last Saturday."],
    KONJ: ["", ["Ich würde am Samstag die schmutzige Küche putzen."], "I would clean the dirty kitchen on Saturday."],
    NS: ["Weil Besuch kommt,", ["Weil Besuch kommt, putze ich am Samstag die schmutzige Küche."], "Because visitors are coming, I'm cleaning the dirty kitchen on Saturday."],
    ZU: ["Ich habe keine Zeit,", ["Ich habe keine Zeit, am Samstag die schmutzige Küche zu putzen."], "I don't have time to clean the dirty kitchen on Saturday."],
    PASS: ["", ["Am Samstag wird die schmutzige Küche geputzt.", "Die schmutzige Küche wird am Samstag geputzt."], "The dirty kitchen is being cleaned on Saturday."],
    IR: ["Er sagt,", ["Er sagt, er putze am Samstag die schmutzige Küche.", "Er sagt, dass er am Samstag die schmutzige Küche putzt.", "Er sagt, er putzt am Samstag die schmutzige Küche."], "He says he's cleaning the dirty kitchen on Saturday."]
  } },
  { id: "k10", de: "Mein Kollege öffnet jeden Morgen das große Fenster.", en: "My colleague opens the big window every morning.", steps: {
    ADJ: ["klein", ["Mein Kollege öffnet jeden Morgen das kleine Fenster."], "My colleague opens the small window every morning."],
    FUT: ["", ["Mein Kollege wird jeden Morgen das große Fenster öffnen."], "My colleague will open the big window every morning."],
    MOD: ["wollen", ["Mein Kollege will jeden Morgen das große Fenster öffnen."], "My colleague wants to open the big window every morning."],
    VERG: ["heute Morgen", ["Mein Kollege hat heute Morgen das große Fenster geöffnet.", "Heute Morgen hat mein Kollege das große Fenster geöffnet."], "My colleague opened the big window this morning."],
    KONJ: ["", ["Mein Kollege würde jeden Morgen das große Fenster öffnen.", "Mein Kollege würde jeden Morgen gern das große Fenster öffnen."], "My colleague would open the big window every morning."],
    NS: ["Es stört mich, dass", ["Es stört mich, dass mein Kollege jeden Morgen das große Fenster öffnet."], "It bothers me that my colleague opens the big window every morning."],
    ZU: ["Mein Kollege vergisst nie,", ["Mein Kollege vergisst nie, jeden Morgen das große Fenster zu öffnen."], "My colleague never forgets to open the big window every morning."],
    PASS: ["", ["Jeden Morgen wird das große Fenster geöffnet.", "Das große Fenster wird jeden Morgen geöffnet."], "The big window is opened every morning."],
    IR: ["Sie sagt,", ["Sie sagt, ihr Kollege öffne jeden Morgen das große Fenster.", "Sie sagt, dass ihr Kollege jeden Morgen das große Fenster öffnet.", "Sie sagt, ihr Kollege öffnet jeden Morgen das große Fenster."], "She says her colleague opens the big window every morning."]
  } },
  { id: "k11", de: "Der Kellner bringt sofort ein kaltes Bier.", en: "The waiter is bringing a cold beer right away.", steps: {
    ADJ: ["frisch", ["Der Kellner bringt sofort ein frisches Bier."], "The waiter is bringing a fresh beer right away."],
    FUT: ["", ["Der Kellner wird sofort ein kaltes Bier bringen."], "The waiter will bring a cold beer right away."],
    MOD: ["sollen", ["Der Kellner soll sofort ein kaltes Bier bringen."], "The waiter is supposed to bring a cold beer right away."],
    VERG: ["", ["Der Kellner hat sofort ein kaltes Bier gebracht."], "The waiter brought a cold beer right away."],
    KONJ: ["", ["Der Kellner würde sofort ein kaltes Bier bringen."], "The waiter would bring a cold beer right away."],
    NS: ["Ich hoffe, dass", ["Ich hoffe, dass der Kellner sofort ein kaltes Bier bringt."], "I hope the waiter brings a cold beer right away."],
    ZU: ["Der Kellner verspricht,", ["Der Kellner verspricht, sofort ein kaltes Bier zu bringen."], "The waiter promises to bring a cold beer right away."],
    PASS: ["", ["Ein kaltes Bier wird sofort gebracht.", "Sofort wird ein kaltes Bier gebracht."], "A cold beer is being brought right away."],
    IR: ["Er sagt,", ["Er sagt, der Kellner bringe sofort ein kaltes Bier.", "Er sagt, dass der Kellner sofort ein kaltes Bier bringt.", "Er sagt, der Kellner bringt sofort ein kaltes Bier."], "He says the waiter is bringing a cold beer right away."]
  } },
  { id: "k12", de: "Wir bestellen heute Abend eine große Pizza.", en: "We're ordering a big pizza tonight.", steps: {
    ADJ: ["vegetarisch", ["Wir bestellen heute Abend eine vegetarische Pizza."], "We're ordering a vegetarian pizza tonight."],
    FUT: ["", ["Wir werden heute Abend eine große Pizza bestellen."], "We will order a big pizza tonight."],
    MOD: ["möchten", ["Wir möchten heute Abend eine große Pizza bestellen."], "We'd like to order a big pizza tonight."],
    VERG: ["gestern Abend", ["Wir haben gestern Abend eine große Pizza bestellt.", "Gestern Abend haben wir eine große Pizza bestellt."], "We ordered a big pizza last night."],
    KONJ: ["", ["Wir würden heute Abend gern eine große Pizza bestellen.", "Wir würden heute Abend eine große Pizza bestellen."], "We would like to order a big pizza tonight."],
    NS: ["Wenn wir Hunger haben,", ["Wenn wir Hunger haben, bestellen wir heute Abend eine große Pizza."], "If we're hungry, we'll order a big pizza tonight."],
    ZU: ["Wir haben Lust,", ["Wir haben Lust, heute Abend eine große Pizza zu bestellen."], "We feel like ordering a big pizza tonight."],
    PASS: ["", ["Heute Abend wird eine große Pizza bestellt.", "Eine große Pizza wird heute Abend bestellt."], "A big pizza is being ordered tonight."],
    IR: ["Sie sagen,", ["Sie sagen, dass sie heute Abend eine große Pizza bestellen.", "Sie sagen, sie bestellen heute Abend eine große Pizza.", "Sie sagen, sie würden heute Abend eine große Pizza bestellen."], "They say they're ordering a big pizza tonight."]
  } }
];
