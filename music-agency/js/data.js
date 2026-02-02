// Veri Yönetim Sistemi
class Database {
    constructor() {
        this.storageKey = 'iconic_booking_data';
        this.defaultData = this.getDefaultData();
        this.init();
    }

    init() {
        if (!this.loadData()) {
            this.saveData(this.defaultData);
        }
        this.cleanupExpiredEvents();
    }

    getDefaultData() {
        return {
            groups: [
                {
                    id: 'dragonborn',
                    name: 'Dragonborn',
                    genre: 'Epic Medieval Metal',
                    founded: '2024',
                    members: '6 Üye',
                    location: 'Türkiye',
                    type: 'ana-grup',
                    logo: 'images/logos/dragonborn.png',
                    image: 'images/groups/dragonborn.jpg',
                    description: '1995\'ten bu yana Epic Metal\'in ateşini taşıyan Ekrem Kani, Nisan 2024\'te Dragonborn\'u bir savaş çağrısı gibi yeniden yükseltti. Çelik gibi riffler, savaş davulu gibi ritimler ve destan kokan atmosferle eski dünyanın onurunu bugünün gücüyle birleştiriyor.',
                    discography: [
                        { title: 'Execution', year: '2025', type: 'Single' },
                        { title: 'Revenge Of Pagan Storms', year: '2025', type: 'Single' }
                    ],
                    membersList: [
                        { name: 'Ekrem Kani', role: 'Vokal/Gitar', image: 'images/members/ekrem.jpg' },
                        { name: 'Cihan Engin', role: 'Lead Gitar', image: 'images/members/cihan.jpg' },
                        { name: 'Yudum Sürmeli', role: 'Bas Gitar', image: 'images/members/yudum.jpg' },
                        { name: 'Çağrı Mustafa Yalçın', role: 'Davul', image: 'images/members/cagri.jpg' },
                        { name: 'Berrak Saka', role: 'Female Vocal', image: 'images/members/berrak.jpg' }
                    ]
                },
                {
                    id: 'kaira',
                    name: 'Kaira',
                    genre: 'Atmospheric Folk-Pagan Metal',
                    founded: '2021',
                    members: '4 Üye',
                    location: 'International',
                    type: 'headliner',
                    logo: 'images/logos/kaira.png',
                    image: 'images/groups/kaira.jpg',
                    description: 'Kadın vokalli atmosferik folk-pagan metal grubu Kaira, Slav kültür mirasından ilham alıyor. Halkının efsanelerini ve söylencelerini yücelten grup, melodik kadın vokalleri, bazen growl\'a dönüşen sert riffleri ve karanlık atmosferiyle dikkat çekiyor.',
                    discography: [
                        { title: 'Воля рока', year: '2006', type: 'Full-length' },
                        { title: 'Колесо Фортуны', year: '2006', type: 'Full-length' },
                        { title: 'Хищница', year: '2008', type: 'Full-length' },
                        { title: 'Дитя огня', year: '2009', type: 'Full-length' },
                        { title: 'Huntress', year: '2009', type: 'Full-length' },
                        { title: 'Late Stone Age', year: '2010', type: 'Full-length' },
                        { title: 'Not for Angels', year: '2013', type: 'Full-length' },
                        { title: 'Roots of Veles', year: '2015', type: 'Full-length' },
                        { title: 'Время тёмных', year: '2021', type: 'Full-length' }
                    ],
                    membersList: [
                        { name: 'Anna Volkova', role: 'Vokal', image: 'images/members/anna.jpg' },
                        { name: 'Pavel Drozdov', role: 'Gitar', image: 'images/members/pavel.jpg' },
                        { name: 'Vitaliy Oleynik', role: 'Bas', image: 'images/members/vitaliy.jpg' },
                        { name: 'Dzmitry Halahanau', role: 'Davul', image: 'images/members/dzmitry.jpg' }
                    ]
                }
            ],
            concerts: [
                {
                    id: 'concert1',
                    title: 'Eric Huthence - Exclusive DJ Performance',
                    date: '2026-04-11',
                    time: '23:00',
                    venue: 'Route Club, Ankara',
                    groups: ['eric'],
                    tags: ['Electronic', 'Metal DJ Set'],
                    status: 'confirmed',
                    ticketLink: '',
                    description: 'Dünyaca ünlü DJ Eric Huthence, Route Club Ankara\'da özel bir performans sergileyecek. Elektronik ve metalin buluştuğu bu özel gecede, Huthence\'in benzersiz soundunu deneyimleyin.',
                    ageLimit: '18+',
                    duration: '23:00 - 04:00',
                    isPast: false
                },
                {
                    id: 'concert2',
                    title: '100% Metal Sunar: Sirenia & Dragonborn',
                    date: '2025-05-10',
                    time: '21:00',
                    venue: 'If Performance Hall, Beşiktaş/İstanbul',
                    groups: ['sirenia', 'dragonborn'],
                    tags: ['Gothic Metal', 'Epic Metal'],
                    status: 'confirmed',
                    ticketLink: 'https://www.biletix.com/etkinlik/5MKV0/TURKIYE/tr',
                    description: 'Sirenia ve Dragonborn birlikte sahne alıyor!',
                    ageLimit: '18+',
                    duration: '21:00 - 01:00',
                    isPast: false
                }
            ],
            groupTypes: [
                { id: 'ana-grup', name: 'Ana Grup', color: '#00b4d8' },
                { id: 'headliner', name: 'Headliner', color: '#ffb347' },
                { id: 'co-headliner', name: 'Co-Headliner', color: '#9d4edd' },
                { id: 'grup', name: 'Grup', color: '#2a9d8f' },
                { id: 'alt-grup', name: 'Alt Grup', color: '#e63946' },
                { id: 'dj', name: 'DJ/Prodüktör', color: '#f4a261' }
            ],
            settings: {
                siteTitle: 'Iconic Booking',
                contactEmail: 'info@iconictr.com',
                contactPhone: '+90 530 237 63 07',
                socialMedia: {
                    facebook: 'https://www.facebook.com/share/1DkcSFbNuv/',
                    instagram: 'https://www.instagram.com/iconic_event_booking',
                    twitter: '#',
                    youtube: '#'
                },
                heroImage: 'images/heroes/hero-bg-dark.jpg'
            }
        };
    }

    loadData() {
        const data = localStorage.getItem(this.storageKey);
        if (data) {
            try {
                this.data = JSON.parse(data);
                return true;
            } catch (e) {
                console.error('Veri yükleme hatası:', e);
                return false;
            }
        }
        return false;
    }

    saveData(data) {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(data));
            this.data = data;
            return true;
        } catch (e) {
            console.error('Veri kaydetme hatası:', e);
            return false;
        }
    }

    getData() {
        return this.data;
    }

    updateData(newData) {
        return this.saveData(newData);
    }

    // Grup İşlemleri
    getAllGroups() {
        return this.data.groups;
    }

    getOurGroups() {
        // Sadece bünyemizdeki gruplar (ana-grup, headliner, co-headliner)
        return this.data.groups.filter(group => 
            ['ana-grup', 'headliner', 'co-headliner'].includes(group.type)
        );
    }

    getGroup(id) {
        return this.data.groups.find(group => group.id === id);
    }

    addGroup(group) {
        const groups = [...this.data.groups, group];
        this.data.groups = groups;
        return this.saveData(this.data);
    }

    updateGroup(id, updatedGroup) {
        const index = this.data.groups.findIndex(group => group.id === id);
        if (index !== -1) {
            this.data.groups[index] = { ...this.data.groups[index], ...updatedGroup };
            return this.saveData(this.data);
        }
        return false;
    }

    deleteGroup(id) {
        const index = this.data.groups.findIndex(group => group.id === id);
        if (index !== -1) {
            this.data.groups.splice(index, 1);
            return this.saveData(this.data);
        }
        return false;
    }

    // Konser İşlemleri
    getAllConcerts() {
        return this.data.concerts;
    }

    getUpcomingConcerts() {
        const today = new Date().toISOString().split('T')[0];
        return this.data.concerts.filter(concert => 
            !concert.isPast && concert.date >= today
        ).sort((a, b) => a.date.localeCompare(b.date));
    }

    getPastConcerts() {
        const today = new Date().toISOString().split('T')[0];
        return this.data.concerts.filter(concert => 
            concert.isPast || concert.date < today
        ).sort((a, b) => b.date.localeCompare(a.date));
    }

    getConcert(id) {
        return this.data.concerts.find(concert => concert.id === id);
    }

    addConcert(concert) {
        // Tarih kontrolü
        const today = new Date().toISOString().split('T')[0];
        concert.isPast = concert.date < today;
        
        const concerts = [...this.data.concerts, concert];
        this.data.concerts = concerts;
        return this.saveData(this.data);
    }

    updateConcert(id, updatedConcert) {
        const index = this.data.concerts.findIndex(concert => concert.id === id);
        if (index !== -1) {
            // Tarih kontrolü
            const today = new Date().toISOString().split('T')[0];
            updatedConcert.isPast = updatedConcert.date < today;
            
            this.data.concerts[index] = { ...this.data.concerts[index], ...updatedConcert };
            return this.saveData(this.data);
        }
        return false;
    }

    deleteConcert(id) {
        const index = this.data.concerts.findIndex(concert => concert.id === id);
        if (index !== -1) {
            this.data.concerts.splice(index, 1);
            return this.saveData(this.data);
        }
        return false;
    }

    // Grup Türü İşlemleri
    getAllGroupTypes() {
        return this.data.groupTypes;
    }

    addGroupType(groupType) {
        const groupTypes = [...this.data.groupTypes, groupType];
        this.data.groupTypes = groupTypes;
        return this.saveData(this.data);
    }

    updateGroupType(id, updatedType) {
        const index = this.data.groupTypes.findIndex(type => type.id === id);
        if (index !== -1) {
            this.data.groupTypes[index] = { ...this.data.groupTypes[index], ...updatedType };
            return this.saveData(this.data);
        }
        return false;
    }

    deleteGroupType(id) {
        // Önce bu türdeki grupları kontrol et
        const groupsWithThisType = this.data.groups.filter(group => group.type === id);
        if (groupsWithThisType.length > 0) {
            return false; // Bu türde gruplar var, silinemez
        }
        
        const index = this.data.groupTypes.findIndex(type => type.id === id);
        if (index !== -1) {
            this.data.groupTypes.splice(index, 1);
            return this.saveData(this.data);
        }
        return false;
    }

    // Ayarlar
    getSettings() {
        return this.data.settings;
    }

    updateSettings(settings) {
        this.data.settings = { ...this.data.settings, ...settings };
        return this.saveData(this.data);
    }

    // Yardımcı Fonksiyonlar
    generateId(prefix = '') {
        return prefix + Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    cleanupExpiredEvents() {
        const today = new Date().toISOString().split('T')[0];
        let updated = false;
        
        this.data.concerts.forEach(concert => {
            if (concert.date < today && !concert.isPast) {
                concert.isPast = true;
                updated = true;
            }
        });
        
        if (updated) {
            this.saveData(this.data);
        }
    }

    // İstatistikler
    getStats() {
        const today = new Date().toISOString().split('T')[0];
        const upcomingConcerts = this.data.concerts.filter(c => !c.isPast && c.date >= today);
        const pastConcerts = this.data.concerts.filter(c => c.isPast || c.date < today);
        const ourGroups = this.getOurGroups();
        
        return {
            totalGroups: this.data.groups.length,
            ourGroups: ourGroups.length,
            totalConcerts: this.data.concerts.length,
            upcomingConcerts: upcomingConcerts.length,
            pastConcerts: pastConcerts.length,
            totalMembers: this.data.groups.reduce((sum, group) => {
                const memberCount = parseInt(group.members) || 0;
                return sum + memberCount;
            }, 0),
            groupTypes: this.data.groupTypes.length
        };
    }
}

// Global database instance
const database = new Database();