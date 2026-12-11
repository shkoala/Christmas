const rooms = [
  { id: "toys", title: "The Toy Workshop", topic: "This, that, these, those", art: "teddy" },
  { id: "pack", title: "Pack the Presents", topic: "Have we got …? A, an, some, any", art: "parcel-green" },
  { id: "post", title: "Santa’s Post Room", topic: "Read a letter and find its parcel", art: "letter" },
];

const shelfToys = [
  { id: "train", count: 1 },
  { id: "bus", count: 2 },
  { id: "robot", count: 1 },
  { id: "kite", count: 2 },
];
const tableToys = [
  { id: "teddy", count: 1 },
  { id: "car", count: 2 },
  { id: "doll", count: 1 },
  { id: "ball", count: 2 },
];
const allToys = [...tableToys, ...shelfToys];

const items = {
  train: { name: "toy train" },
  bus: { name: "toy bus", plural: "toy buses" },
  robot: { name: "robot" },
  kite: { name: "kite" },
  teddy: { name: "teddy bear" },
  car: { name: "toy car" },
  doll: { name: "doll" },
  ball: { name: "ball" },
  orange: { name: "orange", article: "an" },
  juice: { name: "juice", mass: true },
  milk: { name: "milk", mass: true },
  "pencil-case": { name: "pencil case" },
  sweet: { name: "sweet" },
  chocolate: { name: "chocolate", mass: true },
  crayons: { name: "crayons" },
};

const stock = [
  { id: "doll", count: 1 },
  { id: "orange", count: 2 },
  { id: "juice", count: 1 },
  { id: "milk", count: 1 },
  { id: "pencil-case", count: 2 },
  { id: "sweet", count: 3 },
];

const orders = [
  { id: "doll" },
  { id: "orange" },
  { id: "juice" },
  { id: "robot" },
  { id: "sweet", plural: true, count: 2 },
  { id: "chocolate" },
];

const letters = [
  { name: "Mia", parcel: "D", text: "My sister is six. She likes dolls. Can I have a doll and a ball for her, please?" },
  { name: "Ben", parcel: "B", text: "My brother likes trains. Can I have a toy train and an orange for him, please?" },
  { name: "Lily", parcel: "C", text: "I’ve got a teddy bear. I haven’t got a kite. Can I have a kite and some sweets, please?" },
  { name: "Tom", parcel: "A", text: "My favourite subject is Art. Can I have a pencil case and some crayons, please?" },
];

const parcels = [
  { id: "A", art: "parcel-red", contents: [["pencil-case", 1, "a pencil case"], ["crayons", 1, "some crayons"]] },
  { id: "B", art: "parcel-green", contents: [["train", 1, "a toy train"], ["orange", 1, "an orange"]] },
  { id: "C", art: "parcel-blue", contents: [["kite", 1, "a kite"], ["sweet", 2, "some sweets"]] },
  { id: "D", art: "parcel-kraft", contents: [["doll", 1, "a doll"], ["ball", 1, "a ball"]] },
];

const startingState = {
  toys: () => ({ selected: null, wrong: "", solved: new Set() }),
  pack: () => ({ round: 0, questionReady: false, answerReady: false, wrong: "" }),
  post: () => ({ letter: 0, parcel: null, wrong: false, matches: new Map() }),
};

const state = Object.fromEntries(rooms.map(({ id }) => [id, startingState[id]()]));
const app = document.querySelector("#app");
const announcement = document.querySelector("#announcement");
const jobCount = document.querySelector("#job-count");

function noun(id, plural = false) {
  const { name, plural: pluralName } = items[id];
  return plural ? (pluralName ?? name + "s") : name;
}

function artwork(id, count = 1) {
  return Array.from({ length: count }, () =>
    `<img src="assets/${id}.webp" alt="" draggable="false">`
  ).join("");
}

function progress() {
  return {
    toys: [state.toys.solved.size, allToys.length],
    pack: [state.pack.round + Number(state.pack.answerReady), orders.length],
    post: [state.post.matches.size, letters.length],
  };
}

function activeRoom() {
  return rooms.find(room => location.hash === "#" + room.id);
}

function completion(title, detail, next) {
  return `
    <div class="completion">
      <div>
        <h3>${title}</h3>
        <p>${detail}</p>
      </div>
      <a class="button primary" href="#${next?.id ?? "home"}">${next?.title ?? "Back to the workshop"}</a>
    </div>`;
}

function renderHome() {
  const scores = progress();
  return `
    <section class="hero" aria-labelledby="page-title">
      <img class="hero-art" src="assets/workshop-cover.webp" alt="" width="1600" height="900" fetchpriority="high">
      <div class="hero-copy">
        <h1 id="page-title" tabindex="-1">Santa’s Secret<br>Workshop</h1>
        <p>Help the elves get everything ready for Christmas.</p>
        <a class="button hero-button" href="#toys">Start playing <span aria-hidden="true">→</span></a>
      </div>
    </section>
    <nav class="room-links" aria-label="Choose a room">
      ${rooms.map(({ id, title, topic, art }) => {
        const [score, total] = scores[id];
        return `
          <a class="room-link" href="#${id}">
            <span class="room-art ${id}-art">${artwork(art)}</span>
            <span class="room-link-copy">
              <strong>${title}</strong>
              <span>${score === total ? "Complete" : topic}</span>
            </span>
            <span class="room-arrow" aria-hidden="true">→</span>
          </a>`;
      }).join("")}
    </nav>`;
}

function renderActivity(room, content, directions, countLabel) {
  const [done, total] = progress()[room.id];
  return `
    <div class="room-nav">
      <a class="back-link" href="#home"><span aria-hidden="true">←</span> All rooms</a>
      <button class="text-button" type="button" data-action="reset" data-id="${room.id}">Start again</button>
    </div>
    <div class="room-heading">
      <div>
        <h1 id="page-title" tabindex="-1">${room.title}</h1>
        <p>${directions}</p>
      </div>
      <div class="room-progress">
        <span><strong>${done} / ${total}</strong> ${countLabel}</span>
        <progress value="${done}" max="${total}" aria-label="${countLabel}"></progress>
      </div>
    </div>
    ${content}`;
}

function toySentence(toy) {
  const far = shelfToys.includes(toy);
  const many = toy.count > 1;
  const word = far ? (many ? "Those" : "That") : (many ? "These" : "This");
  const rest = many ? "are " + noun(toy.id, true) : "is a " + noun(toy.id);
  return { word, rest, full: word + " " + rest + "." };
}

function renderToyRow(toys, place) {
  return toys.map(toy => {
    const active = toy.id === state.toys.selected;
    const solved = state.toys.solved.has(toy.id);
    const label = toy.count === 1 ? "One " + noun(toy.id) : "Two " + noun(toy.id, true);
    return `
      <button type="button" class="toy-spot ${solved ? "is-done" : ""}"
        data-action="selectToy" data-id="${toy.id}" aria-pressed="${active}"
        aria-label="${label} on the ${place}${solved ? ", checked" : ""}">
        ${artwork(toy.id, toy.count)}
      </button>`;
  }).join("");
}

function renderToys(room) {
  const { selected, solved, wrong } = state.toys;
  const toy = allToys.find(entry => entry.id === selected);
  const sentence = toy && toySentence(toy);
  const checked = solved.has(selected);
  const finished = solved.size === allToys.length;

  const prompt = toy ? `
    <div class="prompt-art">${artwork(toy.id, toy.count)}</div>
    <h2 class="sentence" id="toy-prompt" tabindex="-1">
      <span class="sentence-word ${checked ? "word-solved" : "blank"}">${checked ? sentence.word : "…"}</span>
      ${sentence.rest}.
    </h2>
    ${checked ? `
      <p class="feedback good">Say the whole sentence.</p>
      ${finished ? "" : '<button type="button" class="button primary" data-action="nextToy">Next toy</button>'}`
      : `
      <div class="word-options" role="group" aria-label="Choose the missing word">
        ${["This", "That", "These", "Those"].map(word =>
          `<button type="button" class="choice word-choice ${wrong === word ? "incorrect" : ""}"
            data-action="toyWord" data-id="${word}">${word}</button>`
        ).join("")}
      </div>
      <p class="feedback ${wrong ? "try-again" : ""}">${wrong
        ? "Is it near or far? How many can you see?"
        : "Choose the missing word and say the sentence."}</p>`}`
    : `
    <div class="prompt-art">${artwork("teddy")}</div>
    <h2 class="sentence" id="toy-prompt" tabindex="-1">What can you see?</h2>
    <p>Start with any toy on the shelf or the table.</p>`;

  return renderActivity(room, `
    <div class="toy-layout">
      <div class="toy-stage">
        <img class="stage-art" src="assets/toy-room.webp" alt="" width="1440" height="960">
        <span class="place-label shelf-label">On the shelf <b>· far</b></span>
        <div class="toy-row shelf-row" role="group" aria-label="Toys on the shelf, far away">
          ${renderToyRow(shelfToys, "shelf")}
        </div>
        <span class="place-label table-label">On the table <b>· near</b></span>
        <div class="toy-row table-row" role="group" aria-label="Toys on the table, near you">
          ${renderToyRow(tableToys, "table")}
        </div>
      </div>
      <section class="paper toy-prompt" aria-labelledby="toy-prompt">${prompt}</section>
    </div>
    ${finished ? completion("The toys are ready!", "You’ve checked all eight sentences.", rooms[1]) : ""}`,
  "Pick a toy on the shelf or the table.", "sentences");
}

function orderText(order) {
  const item = items[order.id];
  const target = noun(order.id, order.plural);
  const determiner = order.plural || item.mass ? "any" : (item.article ?? "a");
  const question = `Have we got ${determiner} ${target}?`;
  const yesDeterminer = determiner === "any" ? "some" : determiner;
  return {
    target,
    determiner,
    question,
    yes: `Yes, we have. We’ve got ${yesDeterminer} ${target}.`,
    no: `No, we haven’t. We haven’t got ${determiner} ${target}.`,
    inStock: stock.some(entry => entry.id === order.id),
  };
}

function renderPack(room) {
  const packing = state.pack;
  const order = orders[packing.round];
  const sentence = orderText(order);
  const [done] = progress().pack;
  const finished = done === orders.length;
  const packed = orders.slice(0, done).filter(entry => orderText(entry).inStock);

  return renderActivity(room, `
    <div class="pack-layout">
      <section class="stock-board paper" aria-labelledby="stock-heading">
        <h2 id="stock-heading">On the shelves</h2>
        <ul class="stock-grid">
          ${stock.map(({ id, count }) => `
            <li class="stock-card">
              <div class="stock-art">${artwork(id, count)}</div>
              <span>${items[id].mass ? "Some " + noun(id) : count + " " + noun(id, count > 1)}</span>
            </li>`).join("")}
        </ul>
        <div class="packed">
          <span class="packed-box">${artwork("parcel-green")}</span>
          <div class="packed-contents">
            <h3>In the parcel</h3>
            ${packed.length ? `
              <ul aria-label="Packed items">${packed.map(({ id, count }) => `<li aria-label="${noun(id, count > 1)}">
                ${artwork(id, count)}</li>`).join("")}</ul>` : '<p>It’s empty. Check the first item!</p>'}
          </div>
        </div>
      </section>
      <section class="paper pack-prompt" aria-labelledby="pack-prompt">
        <div class="prompt-art">${artwork(order.id, order.count)}</div>
        <h2 class="sentence" id="pack-prompt" tabindex="-1">
          Have we got <span class="sentence-word ${packing.questionReady ? "word-solved" : "blank"}">${packing.questionReady
            ? sentence.determiner : "…"}</span> ${sentence.target}?
        </h2>
        ${packing.questionReady ? `
          <div class="answer-options" role="group" aria-label="Choose an answer">
            ${["yes", "no"].map(key => `
              <button type="button" data-action="answerStock" data-id="${key}"
                class="choice answer-choice ${packing.wrong === key ? "incorrect" : ""} ${packing.answerReady && (key === "yes") === sentence.inStock ? "correct" : ""}"
                ${packing.answerReady ? "disabled" : ""}>${sentence[key]}</button>`).join("")}
          </div>
          <p class="feedback ${packing.answerReady ? "good" : packing.wrong ? "try-again" : ""}">
            ${packing.answerReady
              ? (sentence.inStock ? "It’s in the parcel. Say the answer aloud." : "We’ll leave that off the list. Say the answer aloud.")
              : (packing.wrong ? "Look at the shelves again. Is it there?" : "Look at the shelves and choose the answer.")}
          </p>
          ${packing.answerReady && !finished ? '<button type="button" class="button primary" data-action="nextOrder">Next item</button>' : ""}`
        : `
          <div class="word-options pack-words" role="group" aria-label="Choose the missing word">
            ${["a", "an", "some", "any"].map(word => `
              <button type="button" class="choice word-choice ${packing.wrong === word ? "incorrect" : ""}"
                data-action="askStock" data-id="${word}">${word}</button>`).join("")}
          </div>
          <p class="feedback ${packing.wrong ? "try-again" : ""}">${packing.wrong
            ? "Try a or an for one thing. Use any for plural words, food or drink you can’t count."
            : "Complete the question and say it aloud."}</p>`}
      </section>
    </div>
    ${finished ? completion("The parcel is packed!", "You’ve checked every item on the list.", rooms[2]) : ""}`,
  "Find out what the elves have got and pack what you can.", "items checked");
}

function renderPost(room) {
  const post = state.post;
  const letter = letters[post.letter];
  const parcel = parcels.find(entry => entry.id === post.parcel);
  const matched = post.matches.has(post.letter);
  const finished = post.matches.size === letters.length;
  const sentTo = parcels.map(entry => {
    const match = [...post.matches].find(([, id]) => id === entry.id);
    return match && letters[match[0]].name;
  });
  const parcelIndex = parcels.indexOf(parcel);
  const parcelRecipient = sentTo[parcelIndex];
  const preview = parcel ? `
    <div class="parcel-preview">
      <h3 id="parcel-preview-title" tabindex="-1">Inside parcel ${parcel.id}</h3>
      <ul class="parcel-items">
        ${parcel.contents.map(([id, count, label]) => `
          <li><div class="parcel-item-art">${artwork(id, count)}</div><span>${label}</span></li>`).join("")}
      </ul>
      ${parcelRecipient ? `<p class="feedback good">Delivered to ${parcelRecipient}.</p>` :
        matched ? `<p class="feedback">Choose a letter that still needs a parcel.</p>` : `
          <button type="button" class="button primary" data-action="deliver">Send to ${letter.name}</button>
          ${post.wrong ? `<p class="feedback try-again">Look at ${letter.name}’s letter again. Try a different parcel.</p>` : ""}`}
      ${matched && !finished ? '<button type="button" class="button quiet" data-action="nextLetter">Next letter <span aria-hidden="true">→</span></button>' : ""}
    </div>` : `<p class="box-instruction">Choose a parcel to see what’s inside.</p>`;

  return renderActivity(room, `
    <div class="post-layout">
      <section class="paper mail-board" aria-labelledby="mail-title">
        <h2 id="mail-title">Letters to Santa</h2>
        <div class="letter-tabs" role="group" aria-label="Choose a letter">
          ${letters.map(({ name }, i) => `
            <button type="button" data-action="openLetter" data-id="${i}"
              class="choice letter-tab ${post.matches.has(i) ? "is-done" : ""}"
              aria-pressed="${post.letter === i}"
              aria-label="${name}’s letter${post.matches.has(i) ? ", matched" : ""}">${name}</button>`).join("")}
        </div>
        <article class="letter-page" aria-label="Letter from ${letter.name}">
          <span class="letter-art">${artwork("letter")}</span>
          <h3>Dear Santa,</h3>
          <p>${letter.text}</p>
          <p class="signature">Love,<br>${letter.name}</p>
          ${matched ? `<p class="letter-match">Parcel ${post.matches.get(post.letter)} delivered</p>` : ""}
        </article>
      </section>
      <section class="paper parcel-board" aria-labelledby="parcels-title">
        <h2 id="parcels-title">The parcels</h2>
        <div class="parcel-grid" role="group" aria-label="Choose a parcel">
          ${parcels.map(({ id, art }, i) => `
            <button type="button" class="choice parcel-button"
              data-action="openParcel" data-id="${id}" aria-pressed="${id === post.parcel}"
              aria-label="Parcel ${id}${sentTo[i] ? ", delivered to " + sentTo[i] : ""}">
              <span class="parcel-art">${artwork(art)}</span>
              <strong>Parcel ${id}</strong>${sentTo[i] ? `<small>${sentTo[i]}</small>` : ""}
            </button>`).join("")}
        </div>
        ${preview}
      </section>
    </div>
    ${finished ? completion("Santa is ready to go!", "Every letter has the right parcel.") : ""}`,
  "Read a letter, open the parcels and send the right one.", "parcels delivered");
}

const activityViews = { toys: renderToys, pack: renderPack, post: renderPost };

function render(focus, message, scroll = false) {
  const room = activeRoom();
  const complete = Object.values(progress()).filter(([done, total]) => done === total).length;
  jobCount.hidden = complete === 0;
  jobCount.textContent = `${complete} / ${rooms.length} jobs done`;
  app.innerHTML = room ? activityViews[room.id](room) : renderHome();
  if (focus) {
    const target = app.querySelector(focus);
    target?.focus({ preventScroll: true });
    if (scroll) target?.scrollIntoView({ block: "nearest" });
  }
  announcement.textContent = message ?? "";
}

function pickToy(id, scroll = false) {
  state.toys.selected = id;
  state.toys.wrong = "";
  render(scroll ? "#toy-prompt" : `[data-action="selectToy"][data-id="${id}"]`, "", scroll);
}

const actions = {
  reset(id) {
    state[id] = startingState[id]();
    render("#page-title", "Ready to play again.");
  },
  selectToy(id) {
    pickToy(id, window.matchMedia("(max-width: 760px)").matches);
  },
  toyWord(word) {
    const { selected, solved } = state.toys;
    const sentence = toySentence(allToys.find(toy => toy.id === selected));
    if (word === sentence.word) {
      solved.add(selected);
      state.toys.wrong = "";
      render("#toy-prompt", sentence.full);
    } else {
      state.toys.wrong = word;
      render(`[data-action="toyWord"][data-id="${word}"]`, "Try again. Is it near or far? How many can you see?");
    }
  },
  nextToy() {
    const next = allToys.find(toy => !state.toys.solved.has(toy.id));
    if (next) pickToy(next.id, true);
  },
  askStock(word) {
    const packing = state.pack;
    const sentence = orderText(orders[packing.round]);
    packing.questionReady = word === sentence.determiner;
    packing.wrong = packing.questionReady ? "" : word;
    render(packing.questionReady ? "#pack-prompt" : `[data-action="askStock"][data-id="${word}"]`,
      packing.questionReady ? sentence.question : "Try a different word.");
  },
  answerStock(answer) {
    const packing = state.pack;
    const sentence = orderText(orders[packing.round]);
    packing.answerReady = (answer === "yes") === sentence.inStock;
    packing.wrong = packing.answerReady ? "" : answer;
    render(packing.answerReady ? "#pack-prompt" : `[data-action="answerStock"][data-id="${answer}"]`,
      packing.answerReady ? sentence[answer] : "Look at the shelves again.");
  },
  nextOrder() {
    state.pack = { ...startingState.pack(), round: state.pack.round + 1 };
    render("#pack-prompt");
  },
  openLetter(id) {
    const letter = Number(id);
    state.post.letter = letter;
    state.post.parcel = state.post.matches.get(letter) ?? null;
    state.post.wrong = false;
    render(`[data-action="openLetter"][data-id="${id}"]`, `Letter from ${letters[letter].name}.`);
  },
  openParcel(id) {
    state.post.parcel = id;
    state.post.wrong = false;
    render(`[data-action="openParcel"][data-id="${id}"]`, `Parcel ${id} is open.`);
  },
  deliver() {
    const post = state.post;
    const letter = letters[post.letter];
    post.wrong = letter.parcel !== post.parcel;
    if (!post.wrong) post.matches.set(post.letter, post.parcel);
    render(post.wrong ? '[data-action="deliver"]' : "#parcel-preview-title", post.wrong
      ? "Try a different parcel." : `Parcel ${post.parcel} delivered to ${letter.name}.`);
  },
  nextLetter() {
    actions.openLetter(letters.findIndex((_, i) => !state.post.matches.has(i)));
    if (window.matchMedia("(max-width: 760px)").matches) {
      app.querySelector("#mail-title").scrollIntoView({ block: "start" });
    }
  },
};

app.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (button) actions[button.dataset.action](button.dataset.id);
});

window.addEventListener("hashchange", () => {
  render("#page-title");
  window.scrollTo(0, 0);
});

render();
