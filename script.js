const countyNames = [
  "Bedfordshire", "Berkshire", "Bristol", "Buckinghamshire", "Cambridgeshire",
  "Cheshire", "Cornwall", "County Durham", "Cumbria", "Derbyshire", "Devon",
  "Dorset", "East Riding of Yorkshire", "East Sussex", "Essex", "Gloucestershire",
  "Greater London", "Greater Manchester", "Hampshire", "Herefordshire",
  "Hertfordshire", "Isle of Wight", "Kent", "Lancashire", "Leicestershire",
  "Lincolnshire", "Merseyside", "Norfolk", "North Yorkshire", "Northamptonshire",
  "Northumberland", "Nottinghamshire", "Oxfordshire", "Rutland", "Shropshire",
  "Somerset", "South Yorkshire", "Staffordshire", "Suffolk", "Surrey",
  "Tyne and Wear", "Warwickshire", "West Midlands", "West Sussex",
  "West Yorkshire", "Wiltshire", "Worcestershire", "City of London"
];

function county(name, region, city, fact) {
  const index = countyNames.indexOf(name);
  const alternatives = [
    countyNames[(index + 7) % countyNames.length],
    countyNames[(index + 17) % countyNames.length],
    countyNames[(index + 29) % countyNames.length]
  ];
  const answers = [name, ...alternatives];
  const correct = 0;
  return {
    category: region,
    question: `Which ceremonial county matches this clue: ${fact}`,
    answers,
    correct,
    fact: `${name}: ${fact}`
  };
}

const questions = [
  county("Bedfordshire", "England", "Luton", "The county town is Bedford."),
  county("Berkshire", "South East", "Reading", "Royal Berkshire surrounds Windsor."),
  county("Bristol", "South West", "Bristol", "Bristol is both a city and ceremonial county."),
  county("Buckinghamshire", "South East", "Aylesbury", "The county is famous for the Chiltern Hills."),
  county("Cambridgeshire", "East", "Cambridge", "The county includes Fenland."),
  county("Cheshire", "North West", "Chester", "Chester is its county town."),
  county("Cornwall", "South West", "Truro", "Cornwall has the Isles of Scilly in its ceremonial county."),
  county("County Durham", "North East", "Durham", "Its county town gives the county its name."),
  county("Cumbria", "North West", "Carlisle", "Cumbria contains the Lake District."),
  county("Derbyshire", "East Midlands", "Matlock", "The Peak District lies mainly in Derbyshire."),
  county("Devon", "South West", "Exeter", "Devon has both English Channel and Atlantic coasts."),
  county("Dorset", "South West", "Dorchester", "The Jurassic Coast is partly in Dorset."),
  county("East Riding of Yorkshire", "Yorkshire", "Beverley", "Its name is also abbreviated to East Yorkshire."),
  county("East Sussex", "South East", "Lewes", "Brighton and Hove is also within the ceremonial county."),
  county("Essex", "East", "Chelmsford", "Essex lies northeast of London."),
  county("Gloucestershire", "South West", "Gloucester", "The Cotswolds cover much of the county."),
  county("Greater London", "London", "London", "Greater London has 32 London boroughs."),
  county("Greater Manchester", "North West", "Manchester", "Manchester is the county's largest city."),
  county("Hampshire", "South East", "Winchester", "Southampton and Portsmouth are included ceremonially."),
  county("Herefordshire", "West Midlands", "Hereford", "It is a largely rural county on the Welsh border."),
  county("Hertfordshire", "East", "Hertford", "It surrounds much of North London."),
  county("Isle of Wight", "South East", "Newport", "The Isle of Wight is a ceremonial county."),
  county("Kent", "South East", "Maidstone", "Kent is known as the Garden of England."),
  county("Lancashire", "North West", "Lancaster", "Lancaster is its county town."),
  county("Leicestershire", "East Midlands", "Glenfield", "Leicester is the county's main city."),
  county("Lincolnshire", "East Midlands", "Lincoln", "Lincolnshire is one of England's largest counties."),
  county("Merseyside", "North West", "Liverpool", "Liverpool is the county's largest city."),
  county("Norfolk", "East", "Norwich", "Norfolk lies on the North Sea."),
  county("North Yorkshire", "Yorkshire", "Northallerton", "It is England's largest ceremonial county by area."),
  county("Northamptonshire", "East Midlands", "Northampton", "Northamptonshire is known for shoemaking history."),
  county("Northumberland", "North East", "Morpeth", "Northumberland has a major border landscape."),
  county("Nottinghamshire", "East Midlands", "West Bridgford", "Nottinghamshire is linked with Robin Hood."),
  county("Oxfordshire", "South East", "Oxford", "Oxford is famous for its university."),
  county("Rutland", "East Midlands", "Oakham", "Rutland is England's smallest historic county."),
  county("Shropshire", "West Midlands", "Shrewsbury", "Shropshire borders Wales."),
  county("Somerset", "South West", "Taunton", "Somerset includes Exmoor and part of the Mendips."),
  county("South Yorkshire", "Yorkshire", "Barnsley", "Sheffield is its largest city."),
  county("Staffordshire", "West Midlands", "Stafford", "Staffordshire is known for the Potteries."),
  county("Suffolk", "East", "Ipswich", "Suffolk lies on the North Sea."),
  county("Surrey", "South East", "Guildford", "Surrey is in the Home Counties."),
  county("Tyne and Wear", "North East", "Newcastle upon Tyne", "It includes Newcastle and Sunderland."),
  county("Warwickshire", "West Midlands", "Warwick", "Warwickshire is Shakespeare's county."),
  county("West Midlands", "West Midlands", "Birmingham", "It includes Birmingham and Coventry."),
  county("West Sussex", "South East", "Chichester", "It borders East Sussex."),
  county("West Yorkshire", "Yorkshire", "Wakefield", "Leeds is its largest city."),
  county("Wiltshire", "South West", "Trowbridge", "Stonehenge stands in Wiltshire."),
  county("Worcestershire", "West Midlands", "Worcester", "Worcester is known for sauce and porcelain."),
  county("City of London", "London", "London", "It is a distinct ceremonial county containing the historic City.")
];

const welcomeScreen = document.getElementById("welcomeScreen");
const quizScreen = document.getElementById("quizScreen");
const resultScreen = document.getElementById("resultScreen");
const startButton = document.getElementById("startButton");
const restartButton = document.getElementById("restartButton");
const homeButton = document.getElementById("homeButton");
const nextButton = document.getElementById("nextButton");
const answersContainer = document.getElementById("answers");
const questionText = document.getElementById("questionText");
const category = document.getElementById("category");
const questionNumber = document.getElementById("questionNumber");
const progressFill = document.getElementById("progressFill");
const feedback = document.getElementById("feedback");
const headerScore = document.getElementById("headerScore");

let currentQuestion = 0;
let score = 0;
let answered = false;

function showScreen(screen) {
  [welcomeScreen, quizScreen, resultScreen].forEach(item => item.classList.remove("active"));
  screen.classList.add("active");
}

function startQuiz() {
  currentQuestion = 0;
  score = 0;
  headerScore.textContent = "0";
  showScreen(quizScreen);
  renderQuestion();
}

function renderQuestion() {
  const item = questions[currentQuestion];
  answered = false;
  nextButton.disabled = true;
  nextButton.innerHTML = currentQuestion === questions.length - 1
    ? "See results <span>→</span>"
    : "Next question <span>→</span>";
  category.textContent = item.category.toUpperCase();
  questionText.textContent = item.question;
  questionNumber.textContent = `${String(currentQuestion + 1).padStart(2, "0")} / ${questions.length}`;
  progressFill.style.width = `${((currentQuestion + 1) / questions.length) * 100}%`;
  feedback.textContent = "";
  answersContainer.innerHTML = "";

  item.answers.forEach((answer, index) => {
    const button = document.createElement("button");
    button.className = "answer-button";
    button.innerHTML = `<span class="letter">${String.fromCharCode(65 + index)}</span><span>${answer}</span>`;
    button.addEventListener("click", () => chooseAnswer(index, button));
    answersContainer.appendChild(button);
  });

  const dots = document.querySelectorAll(".route-dot");
  dots.forEach((dot, index) => {
    dot.classList.toggle("active", index === Math.min(4, Math.floor(currentQuestion / 2.5)));
  });
}

function chooseAnswer(index, selectedButton) {
  if (answered) return;
  answered = true;
  const item = questions[currentQuestion];
  const buttons = answersContainer.querySelectorAll(".answer-button");

  buttons.forEach(button => button.disabled = true);
  if (index === item.correct) {
    selectedButton.classList.add("correct");
    score += 10;
    headerScore.textContent = String(score);
    feedback.textContent = `Correct — ${item.fact}`;
  } else {
    selectedButton.classList.add("wrong");
    buttons[item.correct].classList.add("correct");
    feedback.textContent = `Not quite — ${item.fact}`;
  }
  nextButton.disabled = false;
}

function nextQuestion() {
  if (!answered) return;
  if (currentQuestion < questions.length - 1) {
    currentQuestion++;
    renderQuestion();
  } else {
    showResults();
  }
}

function showResults() {
  showScreen(resultScreen);
  document.getElementById("finalScore").textContent = String(score);
  const title = document.getElementById("resultTitle");
  const message = document.getElementById("resultMessage");
  const globe = document.getElementById("resultGlobe");

  if (score >= 432) {
    title.textContent = "County Master";
    message.textContent = "Exceptional knowledge. You have conquered all 48 counties.";
    globe.textContent = "🏆";
  } else if (score >= 288) {
    title.textContent = "Seasoned Explorer";
    message.textContent = "Great journey. A few more counties will make you a county master.";
    globe.textContent = "🌍";
  } else if (score >= 144) {
    title.textContent = "Curious Traveler";
    message.textContent = "A promising start. Take another trip and grow your map.";
    globe.textContent = "🧭";
  } else {
    title.textContent = "Globe Beginner";
    message.textContent = "Every great explorer starts somewhere. Try the route again.";
    globe.textContent = "🌎";
  }
}

startButton.addEventListener("click", startQuiz);
restartButton.addEventListener("click", startQuiz);
nextButton.addEventListener("click", nextQuestion);
homeButton.addEventListener("click", () => showScreen(welcomeScreen));
