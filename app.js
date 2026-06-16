const participantList = document.getElementById('participantList');
const spinButton = document.getElementById('spinButton');
const spinner = document.getElementById('spinner');
const winner = document.getElementById('winner');

let participants = [];

async function loadParticipants() {
  const response = await fetch('participants.json', { cache: 'no-store' });
  const data = await response.json();
  participants = data.participants || [];

  participantList.innerHTML = '';

  participants.forEach(name => {
    const label = document.createElement('label');
    label.className = 'checkbox-item';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.value = name;

    checkbox.addEventListener('change', saveSelectedParticipants);

    label.appendChild(checkbox);
    label.appendChild(document.createTextNode(name));
    participantList.appendChild(label);
  });

  restoreSelectedParticipants();
}

function getSelectedParticipants() {
  return Array.from(participantList.querySelectorAll('input:checked')).map(input => input.value);
}

function saveSelectedParticipants() {
  localStorage.setItem('selectedParticipants', JSON.stringify(getSelectedParticipants()));
}

function restoreSelectedParticipants() {
  const saved = JSON.parse(localStorage.getItem('selectedParticipants') || '[]');

  participantList.querySelectorAll('input').forEach(input => {
    input.checked = saved.includes(input.value);
  });
}

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function spinItems(items, finalMessagePrefix) {
  if (!items.length) {
    winner.textContent = 'Select at least one person first.';
    return;
  }

  spinButton.disabled = true;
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
      winner.textContent = `${finalMessagePrefix}: ${winningItem}`;
      spinButton.disabled = false;
    }
  }, 95);
}

spinButton.addEventListener('click', () => {
  const selected = getSelectedParticipants();
  saveSelectedParticipants();
  spinItems(selected, 'Winner');
});

loadParticipants();
