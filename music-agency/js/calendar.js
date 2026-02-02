// Konserler Sayfası JavaScript
class CalendarPage {
    constructor() {
        this.database = database;
        this.currentView = 'upcoming';
        this.init();
    }

    init() {
        this.loadConcerts();
        this.setupViewToggle();
        this.setupEventListeners();
        this.setupCalendarView();
    }

    loadConcerts() {
        const concerts = this.currentView === 'upcoming' 
            ? this.database.getUpcomingConcerts()
            : this.database.getPastConcerts();
        
        const concertsList = document.getElementById('concertsList');
        
        if (!concertsList) return;
        
        concertsList.innerHTML = '';
        
        if (concerts.length === 0) {
            concertsList.innerHTML = `
                <div class="concert-item" style="text-align: center;">
                    <h3>${this.currentView === 'upcoming' ? 'Yaklaşan Konser Bulunmuyor' : 'Geçmiş Konser Bulunmuyor'}</h3>
                    <p>${this.currentView === 'upcoming' 
                        ? 'Yakın zamanda planlanan konserlerimiz yok. Lütfen daha sonra tekrar kontrol edin.' 
                        : 'Henüz geçmiş konser kaydımız bulunmuyor.'}</p>
                </div>
            `;
            return;
        }
        
        concerts.forEach(concert => {
            const date = new Date(concert.date);
            const formattedDate = date.toLocaleDateString('tr-TR', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric'
            });
            
            const time = concert.time || '21:00';
            
            const concertElement = document.createElement('div');
            concertElement.className = 'concert-item';
            concertElement.innerHTML = `
                <div class="concert-header">
                    <h3>${concert.title}</h3>
                    <div class="concert-status ${concert.isPast ? 'past' : concert.status}">
                        ${concert.isPast ? 'Geçmiş' : (concert.status === 'confirmed' ? 'Onaylandı' : 'Beklemede')}
                    </div>
                </div>
                <div class="concert-info">
                    <p><i class="fas fa-calendar"></i> ${formattedDate}</p>
                    <p><i class="fas fa-clock"></i> ${time}</p>
                    <p><i class="fas fa-map-marker-alt"></i> ${concert.venue}</p>
                    <p><i class="fas fa-users"></i> ${this.getGroupNames(concert.groups)}</p>
                    <p><i class="fas fa-tag"></i> ${concert.tags.join(', ')}</p>
                </div>
                <div class="concert-actions">
                    ${!concert.isPast && concert.ticketLink ? 
                        `<a href="${concert.ticketLink}" target="_blank" class="btn-ticket">
                            <i class="fas fa-ticket-alt"></i> Bilet Al
                        </a>` :
                        concert.isPast ? 
                        `<button class="btn-ticket" disabled style="background: var(--card-light); color: var(--text-gray);">
                            <i class="fas fa-history"></i> Geçmiş Etkinlik
                        </button>` :
                        `<button class="btn-ticket" disabled>
                            <i class="fas fa-ticket-alt"></i> Yakında Satışta
                        </button>`
                    }
                    <button class="btn-details" onclick="calendarPage.showConcertDetails('${concert.id}')">
                        <i class="fas fa-info-circle"></i> Detaylar
                    </button>
                </div>
            `;
            concertsList.appendChild(concertElement);
        });
    }

    setupViewToggle() {
        const upcomingBtn = document.getElementById('viewUpcoming');
        const pastBtn = document.getElementById('viewPast');
        
        if (upcomingBtn) {
            upcomingBtn.addEventListener('click', () => {
                this.currentView = 'upcoming';
                this.loadConcerts();
                upcomingBtn.classList.add('active');
                if (pastBtn) pastBtn.classList.remove('active');
            });
        }
        
        if (pastBtn) {
            pastBtn.addEventListener('click', () => {
                this.currentView = 'past';
                this.loadConcerts();
                pastBtn.classList.add('active');
                if (upcomingBtn) upcomingBtn.classList.remove('active');
            });
        }
    }

    setupCalendarView() {
        const concerts = this.database.getUpcomingConcerts();
        const calendarContainer = document.getElementById('calendarView');
        
        if (!calendarContainer) return;
        
        // Aylara göre grupla
        const concertsByMonth = {};
        
        concerts.forEach(concert => {
            const date = new Date(concert.date);
            const monthYear = date.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' });
            const monthKey = date.getFullYear() + '-' + (date.getMonth() + 1).toString().padStart(2, '0');
            
            if (!concertsByMonth[monthKey]) {
                concertsByMonth[monthKey] = {
                    name: monthYear,
                    concerts: []
                };
            }
            
            concertsByMonth[monthKey].concerts.push({
                ...concert,
                day: date.getDate()
            });
        });
        
        // Takvim görünümünü oluştur
        calendarContainer.innerHTML = '';
        
        Object.keys(concertsByMonth).sort().forEach(monthKey => {
            const month = concertsByMonth[monthKey];
            const monthDiv = document.createElement('div');
            monthDiv.className = 'month-calendar';
            monthDiv.innerHTML = `
                <h4 style="text-align: center; color: var(--accent-gold); margin-bottom: 1rem;">${month.name}</h4>
                <div style="display: grid; grid-template-columns: repeat(7, 1fr); gap: 5px; text-align: center;">
                    <div style="color: var(--text-gray); padding: 5px;">Pzt</div>
                    <div style="color: var(--text-gray); padding: 5px;">Sal</div>
                    <div style="color: var(--text-gray); padding: 5px;">Çar</div>
                    <div style="color: var(--text-gray); padding: 5px;">Per</div>
                    <div style="color: var(--text-gray); padding: 5px;">Cum</div>
                    <div style="color: var(--text-gray); padding: 5px;">Cmt</div>
                    <div style="color: var(--text-gray); padding: 5px;">Paz</div>
                    ${this.generateCalendarDays(monthKey, month.concerts)}
                </div>
                <div style="margin-top: 1rem; padding-top: 1rem; border-top: 1px solid var(--border-dark);">
                    ${month.concerts.map(concert => `
                        <p style="color: var(--text-gray); margin-bottom: 0.5rem;">
                            <i class="fas fa-music" style="color: var(--accent-blue);"></i>
                            ${concert.day} ${month.name.split(' ')[0]}: ${concert.title}
                        </p>
                    `).join('')}
                </div>
            `;
            calendarContainer.appendChild(monthDiv);
        });
    }

    generateCalendarDays(monthKey, concerts) {
        const [year, month] = monthKey.split('-');
        const firstDay = new Date(year, month - 1, 1).getDay();
        const daysInMonth = new Date(year, month, 0).getDate();
        
        let daysHTML = '';
        
        // Boş günler
        for (let i = 0; i < (firstDay === 0 ? 6 : firstDay - 1); i++) {
            daysHTML += '<div style="padding: 10px;"></div>';
        }
        
        // Günler
        for (let day = 1; day <= daysInMonth; day++) {
            const concertOnDay = concerts.find(c => c.day === day);
            
            if (concertOnDay) {
                daysHTML += `
                    <div style="padding: 10px; background: rgba(0, 180, 216, 0.2); border-radius: 5px; 
                                color: var(--accent-blue); font-weight: bold; cursor: pointer;"
                         onclick="calendarPage.showConcertDetails('${concertOnDay.id}')">
                        ${day}
                    </div>
                `;
            } else {
                daysHTML += `
                    <div style="padding: 10px; color: var(--text-gray);">
                        ${day}
                    </div>
                `;
            }
        }
        
        return daysHTML;
    }

    getGroupNames(groupIds) {
        return groupIds.map(id => {
            const group = this.database.getGroup(id);
            return group ? group.name : id;
        }).join(', ');
    }

    showConcertDetails(concertId) {
        const concert = this.database.getConcert(concertId);
        if (!concert) return;
        
        const date = new Date(concert.date);
        const formattedDate = date.toLocaleDateString('tr-TR', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
        
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <button class="modal-close">&times;</button>
                <h3 style="color: var(--accent-gold); margin-bottom: 1rem;">${concert.title}</h3>
                <p style="color: var(--text-gray-light); margin-bottom: 1rem;">${concert.description}</p>
                <div style="background: rgba(0,0,0,0.3); padding: 1rem; border-radius: 8px; margin-bottom: 1rem;">
                    <p><strong><i class="fas fa-users"></i> Katılımcılar:</strong> ${this.getGroupNames(concert.groups)}</p>
                    <p><strong><i class="fas fa-calendar"></i> Tarih:</strong> ${formattedDate}</p>
                    <p><strong><i class="fas fa-clock"></i> Saat:</strong> ${concert.time} (${concert.duration})</p>
                    <p><strong><i class="fas fa-user-check"></i> Yaş Sınırı:</strong> ${concert.ageLimit}</p>
                    <p><strong><i class="fas fa-map-marker-alt"></i> Mekan:</strong> ${concert.venue}</p>
                    <p><strong><i class="fas fa-tag"></i> Tür:</strong> ${concert.tags.join(', ')}</p>
                    <p><strong><i class="fas fa-info-circle"></i> Durum:</strong> ${concert.isPast ? 'Geçmiş' : (concert.status === 'confirmed' ? 'Onaylandı' : 'Beklemede')}</p>
                </div>
                ${!concert.isPast && concert.ticketLink ? 
                    `<a href="${concert.ticketLink}" target="_blank" class="btn btn-primary" style="width: 100%; margin-bottom: 1rem;">
                        <i class="fas fa-ticket-alt"></i> Bilet Al
                    </a>` : ''
                }
                <button onclick="this.parentElement.parentElement.remove()" class="btn btn-outline" style="width: 100%;">
                    Kapat
                </button>
            </div>
        `;
        
        document.body.appendChild(modal);
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
        
        modal.querySelector('.modal-close').addEventListener('click', () => {
            modal.remove();
            document.body.style.overflow = 'auto';
        });
        
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
                document.body.style.overflow = 'auto';
            }
        });
    }

    setupEventListeners() {
        // Mobil menü
        const mobileMenuBtn = document.getElementById('mobileMenuBtn');
        const navLinks = document.getElementById('navLinks');
        
        if (mobileMenuBtn && navLinks) {
            mobileMenuBtn.addEventListener('click', () => {
                navLinks.classList.toggle('active');
                mobileMenuBtn.innerHTML = navLinks.classList.contains('active') 
                    ? '<i class="fas fa-times"></i>' 
                    : '<i class="fas fa-bars"></i>';
            });
            
            navLinks.querySelectorAll('a').forEach(link => {
                link.addEventListener('click', () => {
                    navLinks.classList.remove('active');
                    mobileMenuBtn.innerHTML = '<i class="fas fa-bars"></i>';
                });
            });
        }
    }
}

// Konserler sayfasını başlat
if (document.getElementById('concertsList')) {
    const calendarPage = new CalendarPage();
}