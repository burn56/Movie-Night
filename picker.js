const spinner = document.getElementById('spinner');
const winner = document.getElementById('winner');
const participantNotice = document.getElementById('participantNotice');
const buttons = Array.from(document.querySelectorAll('[data-spin-type]'));

let options = {};
let selectedParticipants = [];

async function loadOptions() {
  const response = await fetch('picker-options.json', { cache: 'no-store' });
  options = await response.json();
  selectedParticipants = JSON.parse(localStorage.getItem('selectedParticipants') || '[]');

  participantNotice.textContent = selectedParticipants.length
    ? `Currently participating: ${selectedParticipants.join(', ')}`
    : 'No participants selected yet. Horror will remain available until Avery or Nora are selected on the home page.';
}

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function getSpinItems(type) {
  let items = [...(options[type] || [])];

  if (type === 'genres') {
    const blockedBy = options.horrorBlockedBy || [];
    const shouldBlockHorror = selectedParticipants.some(person => blockedBy.includes(person));

    if (shouldBlockHorror) {
      items = items.filter(item => item.toLowerCase() !== 'horror');
    }
  }

  return items;
}

function getWinnerLabel(type) {
  switch (type) {
    case 'movieModes':
      return 'Movie type';
    case 'genres':
      return 'Genre';
    case 'years':
      return 'Year';
    default:
      return 'Result';
  }
}

function spinItems(items, label, activeButton) {
  if (!items.length) {
    winner.textContent = 'No options available.';
    return;
  }

  buttons.forEach(button => button.disabled = true);
  winner.textContent = '';
  spinner.classList.add('spinning');

  const winningItem = randomItem(items);
  let tick = 0;
  const totalTicks = 34 + Math.floor(Math.random() * 16);

  const interval = setInterval(() => {
    tick++;
    spinner.textContent = tick >= totalTicks ? winningItem : randomItem(items);

    if (tick >= totalTicks) {
      clearInterval(interval);
      spinner.classList.remove('spinning');
      winner.textContent = `${label}: ${winningItem}`;
      buttons.forEach(button => button.disabled = false);
    }
  }, 95);
}

buttons.forEach(button => {
  button.addEventListener('click', () => {
    const type = button.dataset.spinType;
    spinItems(getSpinItems(type), getWinnerLabel(type), button);
  });
});

loadOptions();
