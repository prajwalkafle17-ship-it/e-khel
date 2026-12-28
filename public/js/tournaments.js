const searchInput = document.getElementById('tournamentSearch');
const gameFilter = document.getElementById('gameFilter');
const filterButtons = document.querySelectorAll('.filter-btn');

const tournamentCards = document.querySelectorAll('.listing-card');
const noResults = document.getElementById('noResults');
const tournamentCount = document.getElementById('tournamentCount');

let selectedStatus = 'all';

function filterTournaments() {

    const searchValue = searchInput.value.toLowerCase().trim();
    const selectedGame = gameFilter.value.toLowerCase();

    let visibleCount = 0;

    tournamentCards.forEach(card => {

        const title = card.dataset.title;
        const game = card.dataset.game;
        const status = card.dataset.status;

        const matchesSearch =
            title.includes(searchValue) ||
            game.includes(searchValue);

        const matchesGame =
            selectedGame === 'all' ||
            game === selectedGame;

        let matchesStatus = true;

        if (selectedStatus === 'open') {
            matchesStatus =
                status === 'open' || status === 'closing';
        } else if (selectedStatus === 'live') {
            matchesStatus = status === 'live';
        } else if (selectedStatus === 'upcoming') {
            matchesStatus = status === 'upcoming';
        }

        const shouldDisplay =
            matchesSearch && matchesGame && matchesStatus;

        card.style.display = shouldDisplay ? '' : 'none';

        if (shouldDisplay) {
            visibleCount++;
        }

    });

    noResults.style.display =
        visibleCount === 0 ? 'block' : 'none';

    tournamentCount.textContent =
        `Showing ${visibleCount} of ${tournamentCards.length} Tournaments`;
}


// Search
searchInput.addEventListener('input', filterTournaments);


// Game dropdown
gameFilter.addEventListener('change', filterTournaments);


// Status filters
filterButtons.forEach(button => {

    button.addEventListener('click', () => {

        filterButtons.forEach(btn => {
            btn.classList.remove('active');
        });

        button.classList.add('active');

        selectedStatus = button.dataset.status;

        filterTournaments();

    });

});