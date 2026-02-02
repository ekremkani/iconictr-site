// Ana Sayfa JavaScript
class MainApp {
    constructor() {
        this.database = database;
        this.init();
    }

    init() {
        this.loadHero();
        this.loadUpcomingConcerts();
        this.loadOurGroups();
        this.setupEventListeners();
        this.updateNavigation();
        this.updateStats();
    }

    loadHero() {
        const settings = this.database.getSettings();
        const heroSection = document.querySelector('.hero');
        
        if (heroSection && settings.heroImage) {
            heroSection.style.backgroundImage = `
                linear-gradient(rgba(10, 10, 15, 0.9), rgba(20, 20, 31, 0.95)),
                url('${settings.heroImage}')
            `;
            heroSection.style.backgroundSize = 'cover';
            heroSection.style.backgroundPosition = 'center';
        }
    }

    loadUpcomingConcerts() {
        const concerts = this.database.getUpcomingConcerts();
        const concertsList = document.getElementById('concertsListHome');
        
        if (!concertsList) return;
        
        // Liste boşsa mesaj göster
        if (concerts.length === 0) {
            concertsList.innerHTML = `
                <div class="no-data">
                    <i class="fas fa-calendar-times"></i>
                    <h3>Yaklaşan Konser Bulunmuyor</h3>
                    <p>Yakın zamanda planlanan konserlerimiz yok. Lütfen daha sonra tekrar kontrol edin.</p>
                </div>
            `;
            return;
        }
        
        // Konserleri yükle
        concerts.slice(0, 3).forEach(concert => {
            const date = new Date(concert.date);
            const formattedDate = date.toLocaleDateString('tr-TR', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric'
            });
            
            const concertElement = document.createElement('div');
            concertElement.className = 'concert-item';
            concertElement.innerHTML = `
                <div class="concert-header">
                    <h3>${concert.title}</h3>
                    <div class="concert-status ${concert.status}">
                        ${concert.status === 'confirmed' ? 'Onaylandı' : 'Beklemede'}
                    </div>
                </div>
                <div class="concert-info">
                    <p><i class="fas fa-calendar"></i> ${formattedDate}</p>
                    <p><i class="fas fa-clock"></i> ${concert.time}</p>
                    <p><i class="fas fa-map-marker-alt"></i> ${concert.venue}</p>
                </div>
                <div class="concert-actions">
                    ${concert.ticketLink ? 
                        `<a href="${concert.ticketLink}" target="_blank" class="btn-ticket">
                            <i class="fas fa-ticket-alt"></i> Bilet Al
                        </a>` :
                        `<button class="btn-ticket" disabled>
                            <i class="fas fa-ticket-alt"></i> Yakında Satışta
                        </button>`
                    }
                    <button class="btn-details" onclick="mainApp.showConcertDetails('${concert.id}')">
                        <i class="fas fa-info-circle"></i> Detaylar
                    </button>
                </div>
            `;
            concertsList.appendChild(concertElement);
        });
    }

    loadOurGroups() {
        const groups = this.database.getOurGroups();
        const groupsGrid = document.getElementById('groupsGridHome');
        
        if (!groupsGrid) return;
        
        // Grup yoksa mesaj göster
        if (groups.length === 0) {
            groupsGrid.innerHTML = `
                <div class="no-data">
                    <i class="fas fa-users"></i>
                    <h3>Grup Bulunmuyor</h3>
                    <p>Henüz bünyemizde grup bulunmamaktadır.</p>
                </div>
            `;
            return;
        }
        
        // Grupları yükle
        groups.slice(0, 4).forEach(group => {
            const groupType = this.database.getAllGroupTypes().find(t => t.id === group.type);
            const typeName = groupType ? groupType.name : group.type;
            const typeColor = groupType ? groupType.color : '#00b4d8';
            
            const groupElement = document.createElement('div');
            groupElement.className = 'group-card-logo';
            groupElement.innerHTML = `
                <div class="group-logo-container" style="border-color: ${typeColor}">
                    <img src="${group.logo}" alt="${group.name}" class="group-logo-img">
                </div>
                <h3>${group.name}</h3>
                <p><i class="fas fa-music"></i> ${group.genre}</p>
                <div class="group-tags">
                    <span class="group-tag" style="background: ${this.hexToRgba(typeColor, 0.1)}; color: ${typeColor}; border-color: ${this.hexToRgba(typeColor, 0.2)}">
                        ${typeName}
                    </span>
                    <span class="group-tag">${group.location}</span>
                </div>
                <a href="group-detail.html?group=${group.id}" class="btn btn-outline">
                    Detaylı Bilgi <i class="fas fa-arrow-right"></i>
                </a>
            `;
            groupsGrid.appendChild(groupElement);
        });
    }

    getGroupNames(groupIds) {
        return groupIds.map(id => {
            const group = this.database.getGroup(id);
            return group ? group.name : id;
        }).join(', ');
    }

    hexToRgba(hex, alpha) {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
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
        
        // Modal oluştur
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <button class="modal-close">&times;</button>
                <h3 style="color: var(--accent); margin-bottom: 1rem;">${concert.title}</h3>
                <p style="color: var(--text-gray); margin-bottom: 1rem;">${concert.description}</p>
                <div style="background: rgba(0,0,0,0.3); padding: 1rem; border-radius: 8px; margin-bottom: 1rem;">
                    <p><strong><i class="fas fa-users"></i> Katılımcılar:</strong> ${this.getGroupNames(concert.groups)}</p>
                    <p><strong><i class="fas fa-calendar"></i> Tarih:</strong> ${formattedDate}</p>
                    <p><strong><i class="fas fa-clock"></i> Saat:</strong> ${concert.time} (${concert.duration})</p>
                    <p><strong><i class="fas fa-user-check"></i> Yaş Sınırı:</strong> ${concert.ageLimit}</p>
                    <p><strong><i class="fas fa-map-marker-alt"></i> Mekan:</strong> ${concert.venue}</p>
                    <p><strong><i class="fas fa-tag"></i> Tür:</strong> ${concert.tags.join(', ')}</p>
                </div>
                ${concert.ticketLink ? 
                    `<a href="${concert.ticketLink}" target="_blank" class="btn btn-primary" style="width: 100%; margin-bottom: 1rem;">
                        <i class="fas fa-ticket-alt"></i> Bilet Al
                    </a>` : ''
                }
                <button onclick="this.parentElement.parentElement.remove(); document.body.style.overflow = 'auto';" class="btn btn-outline" style="width: 100%;">
                    Kapat
                </button>
            </div>
        `;
        
        document.body.appendChild(modal);
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
        
        // Kapatma işlevleri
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
        
        // ESC tuşu ile kapat
        document.addEventListener('keydown', function escHandler(e) {
            if (e.key === 'Escape') {
                modal.remove();
                document.body.style.overflow = 'auto';
                document.removeEventListener('keydown', escHandler);
            }
        });
    }

    updateStats() {
        const stats = this.database.getStats();
        
        if (document.getElementById('totalGroupsStat')) {
            document.getElementById('totalGroupsStat').textContent = stats.ourGroups;
        }
        if (document.getElementById('totalConcertsStat')) {
            document.getElementById('totalConcertsStat').textContent = stats.totalConcerts;
        }
        if (document.getElementById('upcomingConcertsStat')) {
            document.getElementById('upcomingConcertsStat').textContent = stats.upcomingConcerts;
        }
        if (document.getElementById('totalMembersStat')) {
            document.getElementById('totalMembersStat').textContent = stats.totalMembers;
        }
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
            
            // Menü linklerine tıklayınca kapat
            navLinks.querySelectorAll('a').forEach(link => {
                link.addEventListener('click', () => {
                    navLinks.classList.remove('active');
                    mobileMenuBtn.innerHTML = '<i class="fas fa-bars"></i>';
                });
            });
            
            // Dışarı tıklayınca kapat
            document.addEventListener('click', (e) => {
                if (!navLinks.contains(e.target) && !mobileMenuBtn.contains(e.target) && navLinks.classList.contains('active')) {
                    navLinks.classList.remove('active');
                    mobileMenuBtn.innerHTML = '<i class="fas fa-bars"></i>';
                }
            });
        }
        
        // Smooth scroll (varsa)
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function(e) {
                if (this.getAttribute('href') === '#') return;
                
                e.preventDefault();
                const targetId = this.getAttribute('href');
                const targetElement = document.querySelector(targetId);
                
                if (targetElement) {
                    const navbarHeight = document.querySelector('.navbar').offsetHeight;
                    const targetPosition = targetElement.offsetTop - navbarHeight;
                    
                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                }
            });
        });
    }

    updateNavigation() {
        // Aktif sayfayı işaretle
        const currentPage = window.location.pathname.split('/').pop() || 'index.html';
        const navLinks = document.querySelectorAll('.nav-links a');
        
        navLinks.forEach(link => {
            const linkPage = link.getAttribute('href');
            if (linkPage === currentPage || (currentPage === 'index.html' && linkPage === 'index.html')) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });
    }
}

// Uygulamayı başlat (sayfa yüklendiğinde)
let mainApp;

document.addEventListener('DOMContentLoaded', () => {
    mainApp = new MainApp();
});

// Global erişim için
window.mainApp = mainApp;