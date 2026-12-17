const form = document.getElementById('eventForm');
const container = document.getElementById('events');
const filter = document.getElementById('filter');
const message = document.getElementById('message');

// Load events
async function loadEvents() {

    let url = '/api/events';

    if (filter.value) {
        url += '?category=' + encodeURIComponent(filter.value);
    }

    try {
        const response = await fetch(url);
        const events = await response.json();

        if (!response.ok) {
            throw new Error(events.error);
        }

        container.replaceChildren();

        if (events.length === 0) {
            container.textContent = 'No events found';
            return;
        }

        events.forEach(event => {

            const card = document.createElement('div');
            card.className = 'card';

            const title = document.createElement('h3');
            title.textContent = event.title;

            card.appendChild(title);

            const details = [
                'Date: ' + event.date,
                'Location: ' + event.location,
                'Category: ' + event.category,
                'Capacity: ' + event.capacity,
                event.isFree ? 'Free' : 'Paid'
            ];

            details.forEach(detail => {
                const p = document.createElement('p');
                p.textContent = detail;
                card.appendChild(p);
            });

            container.appendChild(card);
        });

    } catch (error) {
        container.textContent = error.message;
    }
}

// Add new event
form.addEventListener('submit', async (event) => {

    event.preventDefault();

    const newEvent = {
        title: document.getElementById('title').value,
        date: document.getElementById('date').value,
        location: document.getElementById('location').value,
        category: document.getElementById('category').value,
        capacity: Number(document.getElementById('capacity').value),
        isFree: document.getElementById('isFree').checked
    };

    try {
        const response = await fetch('/api/events', {
            method: 'POST',

            headers: {
                'Content-Type': 'application/json'
            },

            body: JSON.stringify(newEvent)
        });

        const result = await response.json();

        if (!response.ok) {
            message.textContent = result.error;
            message.style.color = 'red';
            return;
        }

        message.textContent = 'Event added successfully!';
        message.style.color = 'green';

        form.reset();
        filter.value = '';

        await loadEvents();

    } catch (error) {
        message.textContent = 'Cannot connect to the server';
        message.style.color = 'red';
    }
});

// Filter events
filter.addEventListener('change', loadEvents);

// Initial loading
loadEvents();