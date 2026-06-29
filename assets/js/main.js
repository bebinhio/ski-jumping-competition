/**
 * Ski Jumping Tournament Manager
 * Optimized for 10-inch Tablets
 */

class Tournament {
    constructor() {
        this.state = {
            competitionName: '',
            hills: [],
            jumpers: [],
            currentHillIndex: 0,
            currentRound: 'qualification', // qualification, firstRound, secondRound
            jumperIndex: 0,
            results: {}, // { hillName: { qualification: [], firstRound: [], secondRound: [] } }
            worldCupStandings: []
        };

        this.init();
    }

    init() {
        this.loadFromLocalStorage();
        this.bindEvents();
        this.render();
        this.refreshCompetitionList();
    }

    // --- State Management ---

    saveToLocalStorage() {
        localStorage.setItem('skiJumpTournament', JSON.stringify(this.state));
    }

    loadFromLocalStorage() {
        const saved = localStorage.getItem('skiJumpTournament');
        if (saved) {
            this.state = JSON.parse(saved);
        }
    }

    async saveToServer() {
        if (!this.state.competitionName) return;

        try {
            const response = await fetch('save_progress.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    competition_name: this.state.competitionName,
                    data: this.state
                })
            });
            const result = await response.json();
            console.log('Saved to server:', result);
        } catch (err) {
            console.error('Save failed:', err);
        }
    }

    // --- UI Rendering ---

    render() {
        this.updateStatus();
        this.renderHillInfo();
        this.renderSidebarStandings();
        this.renderContent();
    }

    updateStatus() {
        const badge = document.getElementById('current-competition-status');
        if (badge) badge.textContent = this.state.competitionName || 'No Competition';
    }

    renderHillInfo() {
        const info = document.getElementById('current-hill-info');
        if (!info) return;

        const hill = this.getCurrentHill();
        if (!hill) {
            info.innerHTML = '<p class="placeholder">Select a hill to start.</p>';
            return;
        }

        info.innerHTML = `
            <h2>${hill.name} - ${hill.location} (K-${hill.kPoint})</h2>
        `;
    }

    renderSidebarStandings() {
        const list = document.getElementById('sidebar-standings-list');
        if (!list) return;

        const sorted = [...this.state.worldCupStandings].sort((a, b) => b.points - a.points);
        const top15 = sorted.slice(0, 15);

        if (top15.length === 0) {
            list.innerHTML = '<p class="placeholder">No data yet.</p>';
            return;
        }

        list.innerHTML = top15.map((s, i) => `
            <div class="sidebar-standings-row">
                <span class="rank">${i + 1}</span>
                <span class="name">${s.name}</span>
                <span class="points">${s.points}</span>
            </div>
        `).join('');
    }

    renderContent() {
        const content = document.getElementById('round-view');
        if (!content) return;

        if (!this.state.competitionName || this.state.hills.length === 0) {
            content.innerHTML = `
                <div class="welcome-screen">
                    <h2>Welcome to Ski Jumping Tournament</h2>
                    <p>Select your hills and jumpers to begin!</p>
                </div>
            `;
            return;
        }

        const round = this.state.currentRound;
        const jumpers = this.getJumpersForCurrentRound();
        const currentJumper = jumpers[this.state.jumperIndex];

        if (!currentJumper) {
            this.renderRoundEnd();
            return;
        }

        content.innerHTML = `
            <div class="round-header">
                <h2>${this.getRoundLabel(round)}</h2>
                <div class="progress">${this.state.jumperIndex + 1} / ${jumpers.length}</div>
            </div>

            <div class="card jumper-entry-card">
                <div class="jumper-profile-header">
                    <div class="jumper-photo">
                        <img src="${currentJumper.image || 'assets/img/jumpers/placeholder.png'}" alt="${currentJumper.name}">
                    </div>
                    <div class="jumper-info">
                        <p>Current Jumper</p>
                        <h2>${currentJumper.name}</h2>
                        <p class="nationality-badge">${currentJumper.nationality}</p>
                    </div>
                </div>
                <div class="input-section">
                    <div class="input-field">
                        <label>Distance (m)</label>
                        <div class="touch-input" id="distance-input">0.0</div>
                    </div>
                    <div class="input-field">
                        <label>Judges Notes</label>
                        <div class="judges-notes-grid">
                            ${[0, 1, 2, 3, 4].map(i => `<div class="note-input" data-index="${i}">0.0</div>`).join('')}
                        </div>
                    </div>
                    <button class="btn btn-primary btn-large" id="confirm-jump">Confirm Jump</button>
                </div>
            </div>

            <div class="standings-container card">
                <h3>Live Standings</h3>
                <table id="standings">
                    <thead>
                        <tr>
                            <th>Rank</th>
                            <th>Name</th>
                            <th>Nationality</th>
                            ${round === 'secondRound' ? '<th>1st</th><th>2nd</th>' : '<th>Dist</th>'}
                            <th>Score</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${this.renderStandingsRows()}
                    </tbody>
                </table>
            </div>
        `;

        if (round === 'secondRound') {
            const upcoming = jumpers.slice(this.state.jumperIndex + 1);
            if (upcoming.length > 0) {
                content.innerHTML += `
                    <div class="upcoming-jumpers-list card">
                        <h3>Upcoming Jumpers</h3>
                        <div class="upcoming-grid">
                            ${upcoming.map(u => {
                    const frRes = (this.state.results[this.getCurrentHill().name]['firstRound'] || []).find(r => r.id === u.id);
                    const frScore = frRes ? frRes.totalScore.toFixed(1) : '---';
                    return `<div class="upcoming-item">${u.name} <small>(${frScore} pts)</small></div>`;
                }).join('')}
                        </div>
                    </div>
                `;
            }
        }
    }

    renderStandingsRows() {
        const hill = this.getCurrentHill();
        if (!hill) return '';

        const hillName = hill.name;
        const round = this.state.currentRound;
        const results = (this.state.results[hillName] && this.state.results[hillName][round]) || [];

        if (round === 'secondRound') {
            const firstRoundResults = (this.state.results[hillName] && this.state.results[hillName]['firstRound']) || [];
            const sorted = [...results].sort((a, b) => b.totalScore - a.totalScore);

            return sorted.map((res, i) => {
                const fr = firstRoundResults.find(r => r.id === res.id) || { distance: 0 };
                return `
                    <tr>
                        <td>${i + 1}</td>
                        <td>${res.name}</td>
                        <td>${res.nationality}</td>
                        <td>${fr.distance.toFixed(1)}m</td>
                        <td>${res.distance.toFixed(1)}m</td>
                        <td><strong>${res.totalScore.toFixed(1)}</strong></td>
                    </tr>
                `;
            }).join('');
        }

        const sorted = [...results].sort((a, b) => b.totalScore - a.totalScore);
        return sorted.map((res, i) => {
            let className = '';
            if (round === 'qualification' && i >= 50) className = 'unqualified-row';
            if (round === 'firstRound' && i >= 30) className = 'unqualified-row';

            return `
                <tr class="${className}">
                    <td>${i + 1}</td>
                    <td>${res.name}</td>
                    <td>${res.nationality}</td>
                    <td>${res.distance.toFixed(1)}m</td>
                    <td><strong>${res.totalScore.toFixed(1)}</strong></td>
                </tr>
            `;
        }).join('');
    }

    renderRoundEnd() {
        const rounds = ['qualification', 'firstRound', 'secondRound'];
        const currentIndex = rounds.indexOf(this.state.currentRound);
        let btnText = "Proceed To Next Stage";

        if (currentIndex === 0) btnText = "Proceed to 1st Round";
        else if (currentIndex === 1) btnText = "Proceed to Final Round";
        else if (this.state.currentHillIndex < this.state.hills.length - 1) btnText = "Proceed to Next Competition";
        else btnText = "Show Final Results";

        const content = document.getElementById('round-view');
        if (content) {
            content.innerHTML = `
                <div class="card text-center">
                    <h2>Round Complete!</h2>
                    <div class="button-group" style="margin-top: 2rem;">
                        <button class="btn btn-primary btn-large" id="proceed-next">${btnText}</button>
                    </div>
                </div>
                <div class="standings-container card" style="margin-top: 2rem;">
                     ${this.renderFinalStandings()}
                </div>
            `;
        }
    }

    renderFinalStandings() {
        const hill = this.getCurrentHill();
        const hillName = hill ? hill.name : '';
        return `
            <h3>Final Hill Standings: ${hillName}</h3>
            <table id="standings">
                <thead><tr><th>Rank</th><th>Name</th><th>Score</th></tr></thead>
                <tbody>${this.renderStandingsRows()}</tbody>
            </table>
        `;
    }

    renderFinalTournamentStandings() {
        const content = document.getElementById('round-view');
        if (!content) return;

        const sorted = [...this.state.worldCupStandings].sort((a, b) => b.points - a.points);
        content.innerHTML = `
            <div class="card text-center">
                <h1>Tournament Complete!</h1>
                <p>Congratulations to all jumpers!</p>
                <button class="btn btn-primary" onclick="location.reload()" style="margin-top: 1rem;">Start Over</button>
            </div>
            
            <div class="standings-container card" style="margin-top: 2rem;">
                <h3>General Classification (World Cup Points)</h3>
                <table id="standings">
                    <thead>
                        <tr>
                            <th>Rank</th>
                            <th>Name</th>
                            <th>Nation</th>
                            <th>Points</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${sorted.map((s, i) => `
                            <tr>
                                <td>${i + 1}</td>
                                <td>${s.name}</td>
                                <td>${s.nationality}</td>
                                <td><strong>${s.points}</strong></td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
        this.renderSidebarStandings();
    }

    // --- Logic ---

    getCurrentHill() {
        return this.state.hills[this.state.currentHillIndex];
    }

    getJumpersForCurrentRound() {
        if (this.state.currentRound === 'qualification') {
            return this.state.jumpers;
        }

        const hill = this.getCurrentHill();
        if (!hill) return [];

        const hillName = hill.name;
        const prevRound = this.state.currentRound === 'firstRound' ? 'qualification' : 'firstRound';
        const results = (this.state.results[hillName] && this.state.results[hillName][prevRound]) || [];
        const limit = this.state.currentRound === 'firstRound' ? 50 : 30;

        const shooters = results
            .sort((a, b) => b.totalScore - a.totalScore)
            .slice(0, limit);

        shooters.reverse();
        return shooters.map(r => ({ id: r.id, name: r.name, nationality: r.nationality }));
    }

    getRoundLabel(key) {
        const labels = {
            'qualification': 'Qualification',
            'firstRound': '1st Round',
            'secondRound': '2nd Round (Final)'
        };
        return labels[key] || key;
    }

    updateWorldCupStandings() {
        const hill = this.getCurrentHill();
        if (!hill) return;

        const hillName = hill.name;
        const results = (this.state.results[hillName] && this.state.results[hillName]['secondRound']) || [];
        if (results.length === 0) return;

        const pointsSystem = [100, 80, 60, 50, 45, 40, 36, 32, 29, 26, 24, 22, 20, 18, 16, 15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1];
        const sorted = [...results].sort((a, b) => b.totalScore - a.totalScore);

        sorted.forEach((res, i) => {
            const points = pointsSystem[i] || 0;
            let entry = this.state.worldCupStandings.find(s => s.id === res.id);
            if (!entry) {
                entry = { id: res.id, name: res.name, nationality: res.nationality, points: 0 };
                this.state.worldCupStandings.push(entry);
            }
            entry.points += points;
        });
    }

    calculateScore(distance, notes) {
        const hill = this.getCurrentHill();
        if (!hill) return 0;

        const kPoint = hill.kPoint;
        const pointsPerMeter = kPoint >= 110 ? 1.8 : 2.0;
        const baseScore = (kPoint >= 200 ? 120 : 60);
        const distancePoints = baseScore + (distance - kPoint) * pointsPerMeter;

        const sortedNotes = [...notes].sort((a, b) => a - b);
        const stylePoints = sortedNotes[1] + sortedNotes[2] + sortedNotes[3];

        return distancePoints + stylePoints;
    }

    confirmCurrentJump() {
        const distElem = document.getElementById('distance-input');
        const noteElems = document.querySelectorAll('.note-input');

        if (!distElem) return;

        const distance = parseFloat(distElem.textContent);
        const notes = Array.from(noteElems).map(el => parseFloat(el.textContent));

        if (distance <= 0) {
            alert("Please enter a distance!");
            return;
        }

        if (notes.some(n => n <= 0)) {
            alert("All 5 judge notes must be entered!");
            return;
        }

        const hill = this.getCurrentHill();
        if (!hill) return;

        const hillName = hill.name;
        const round = this.state.currentRound;
        const jumpers = this.getJumpersForCurrentRound();
        const jumper = jumpers[this.state.jumperIndex];

        if (!this.state.results[hillName]) this.state.results[hillName] = {};
        if (!this.state.results[hillName][round]) this.state.results[hillName][round] = [];

        let totalScore = this.calculateScore(distance, notes);

        // Combined score for second round
        if (round === 'secondRound') {
            const firstRoundResults = this.state.results[hillName]['firstRound'] || [];
            const frRes = firstRoundResults.find(r => r.id === jumper.id);
            if (frRes) {
                totalScore += frRes.totalScore;
            }
        }

        this.state.results[hillName][round].push({
            id: jumper.id,
            name: jumper.name,
            nationality: jumper.nationality,
            distance,
            notes,
            totalScore
        });

        this.state.jumperIndex++;
        this.saveToLocalStorage();
        this.saveToServer();
        this.render();
    }

    proceedNext() {
        const rounds = ['qualification', 'firstRound', 'secondRound'];
        const currentIndex = rounds.indexOf(this.state.currentRound);

        if (currentIndex < rounds.length - 1) {
            this.state.currentRound = rounds[currentIndex + 1];
            this.state.jumperIndex = 0;
        } else {
            this.updateWorldCupStandings();

            if (this.state.currentHillIndex < this.state.hills.length - 1) {
                this.state.currentHillIndex++;
                this.state.currentRound = 'qualification';
                this.state.jumperIndex = 0;
            } else {
                this.renderFinalTournamentStandings();
                return;
            }
        }

        this.saveToLocalStorage();
        this.saveToServer();
        this.render();
    }

    // --- Numpad Logic ---

    openNumpad(targetElement, valueType) {
        const pad = document.getElementById('touch-numpad');
        if (!pad) return;

        // Ensure we handle commas just in case browser/user locale shows them
        let currentText = targetElement.textContent.replace(',', '.');
        const display = pad.querySelector('.numpad-display');
        display.textContent = currentText;
        pad.style.display = 'flex';

        this.numpadTarget = targetElement;
        this.numpadValueType = valueType;

        // Robust zero check: if value is effectively 0 or starts with 0.0, clear buffer for fresh input
        const currentVal = parseFloat(currentText) || 0;
        this.numpadBuffer = (currentVal === 0) ? '' : currentText;
    }

    handleNumpadInput(val) {
        const display = document.querySelector('.numpad-display');
        if (!display) return;

        if (val === '.') {
            if (!this.numpadBuffer.includes('.')) {
                // If buffer is empty and user types '.', start with '0.'
                if (this.numpadBuffer === '') this.numpadBuffer = '0';
                this.numpadBuffer += '.';
            }
        } else if (val === 'Del') {
            this.numpadBuffer = this.numpadBuffer.slice(0, -1);
        } else {
            // Handle numeric input
            this.numpadBuffer += val;

            // For notes, prohibit > 20 immediately
            if (this.numpadValueType === 'note') {
                const num = parseFloat(this.numpadBuffer);
                if (num > 20) {
                    this.numpadBuffer = "20";
                }
            }
        }

        display.textContent = this.numpadBuffer || '0.0';
    }

    closeNumpad(ok) {
        if (ok && this.numpadTarget) {
            let val = parseFloat(this.numpadBuffer) || 0;

            if (this.numpadValueType === 'note') {
                if (val < 1.0) val = 1.0;
                if (val > 20.0) val = 20.0;
            }

            this.numpadTarget.textContent = val.toFixed(1);
        }
        const pad = document.getElementById('touch-numpad');
        if (pad) pad.style.display = 'none';
    }

    // --- Setup Logic ---

    async startNewCompetition() {
        const name = prompt("Enter Competition Name:");
        if (!name) return;

        this.state = {
            competitionName: name,
            hills: [],
            jumpers: [],
            currentHillIndex: 0,
            currentRound: 'qualification',
            jumperIndex: 0,
            results: {},
            worldCupStandings: []
        };

        this.saveToLocalStorage();
        this.render();
        this.openModal('hill-modal');
    }

    openModal(id) {
        const modal = document.getElementById(id);
        if (modal) {
            modal.style.display = 'grid';
            if (id === 'hill-modal') this.populateHills();
            if (id === 'jumper-modal') this.populateJumpers();
        }
    }

    async populateHills() {
        try {
            const res = await fetch('data/hills.json');
            const hills = await res.json();
            const list = document.getElementById('hill-list');
            if (list) {
                list.innerHTML = hills.map(h => `
                    <li>
                        <label>
                            <input type="checkbox" data-hill='${JSON.stringify({ id: h.id, name: h.name, location: h.location, kPoint: h.k_point })}'>
                            ${h.name} - ${h.location} (K-${h.k_point})
                        </label>
                    </li>
                `).join('');
            }
        } catch (err) { console.error(err); }
    }

    async populateJumpers() {
        try {
            const res = await fetch('data/jumpers.json');
            const jumpers = await res.json();
            const list = document.getElementById('jumper-list');
            if (list) {
                list.innerHTML = jumpers.map(j => `
                    <li>
                        <label>
                            <input type="checkbox" data-jumper='${JSON.stringify(j)}'>
                            ${j.name} (${j.nationality})
                        </label>
                    </li>
                `).join('');
            }
        } catch (err) { console.error(err); }
    }

    addSelectedHills() {
        const checked = document.querySelectorAll('#hill-list input:checked');
        this.state.hills = Array.from(checked).map(c => JSON.parse(c.dataset.hill));
        this.closeModal('hill-modal');
        this.render();
        this.openModal('jumper-modal');
    }

    addSelectedJumpers() {
        const checked = document.querySelectorAll('#jumper-list input:checked');
        this.state.jumpers = Array.from(checked).map(c => JSON.parse(c.dataset.jumper));
        this.closeModal('jumper-modal');
        this.saveToLocalStorage();
        this.saveToServer();
        this.render();
    }

    closeModal(id) {
        const modal = document.getElementById(id);
        if (modal) modal.style.display = 'none';
    }

    async refreshCompetitionList() {
        try {
            const res = await fetch('list_competitions.php');
            const files = await res.json();
            const dropdown = document.getElementById('saved-competitions');
            if (dropdown) {
                dropdown.innerHTML = '<option value="">-- Competitions --</option>' +
                    files.map(f => `<option value="${f.replace('.json', '')}">${f.replace('.json', '')}</option>`).join('');
            }
        } catch (err) { console.error(err); }
    }

    async loadCompetition() {
        const dropdown = document.getElementById('saved-competitions');
        if (!dropdown) return;

        const name = dropdown.value;
        if (!name) return;

        try {
            const res = await fetch(`load_progress.php?competition_name=${encodeURIComponent(name)}`);
            const data = await res.json();
            if (data.status === 'success') {
                this.state = data.data;
                this.saveToLocalStorage();
                this.render();
            }
        } catch (err) { console.error(err); }
    }

    async deleteCompetition() {
        const dropdown = document.getElementById('saved-competitions');
        if (!dropdown) return;

        const name = dropdown.value;
        if (!name) return;

        if (!confirm(`Are you sure you want to delete "${name}"?`)) return;

        try {
            const response = await fetch('delete_progress.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ competition_name: name })
            });

            const result = await response.json();
            if (result.status === 'success') {
                alert(result.message);
                if (this.state.competitionName === name) {
                    this.state.competitionName = '';
                    localStorage.removeItem('skiJumpTournament');
                }
                this.refreshCompetitionList();
                this.render();
            } else {
                alert(result.message);
            }
        } catch (err) {
            console.error('Delete failed:', err);
        }
    }

    showFullStandings() {
        const list = document.getElementById('full-standings-list');
        if (!list) return;

        const sorted = [...this.state.worldCupStandings].sort((a, b) => b.points - a.points);
        list.innerHTML = sorted.map((s, i) => `
            <tr>
                <td>${i + 1}</td>
                <td>${s.name}</td>
                <td>${s.nationality}</td>
                <td><strong>${s.points}</strong></td>
            </tr>
        `).join('');

        this.openModal('full-standings-modal');
    }

    bindEvents() {
        const content = document.getElementById('content');
        if (content) {
            content.addEventListener('click', (e) => {
                if (e.target.id === 'distance-input') this.openNumpad(e.target, 'distance');
                if (e.target.classList.contains('note-input')) this.openNumpad(e.target, 'note');
                if (e.target.id === 'confirm-jump') this.confirmCurrentJump();
                if (e.target.id === 'proceed-next') this.proceedNext();
            });
        }

        const pad = document.getElementById('touch-numpad');
        if (pad) {
            pad.addEventListener('click', (e) => {
                if (e.target.classList.contains('num-btn')) {
                    this.handleNumpadInput(e.target.textContent);
                }
                if (e.target.classList.contains('action-ok')) this.closeNumpad(true);
                if (e.target.classList.contains('action-cancel')) this.closeNumpad(false);
            });
        }

        const btnSave = document.getElementById('save-competition');
        if (btnSave) btnSave.addEventListener('click', () => this.startNewCompetition());

        const btnLoad = document.getElementById('load-competition');
        if (btnLoad) btnLoad.addEventListener('click', () => this.loadCompetition());

        const btnDelete = document.getElementById('delete-competition');
        if (btnDelete) btnDelete.addEventListener('click', () => this.deleteCompetition());

        const btnHills = document.getElementById('show-hills-modal');
        if (btnHills) btnHills.addEventListener('click', () => this.openModal('hill-modal'));

        const btnJumpers = document.getElementById('show-jumpers-modal');
        if (btnJumpers) btnJumpers.addEventListener('click', () => this.openModal('jumper-modal'));

        const btnAddHills = document.getElementById('add-selected-hills');
        if (btnAddHills) btnAddHills.addEventListener('click', () => this.addSelectedHills());

        const btnAddJumpers = document.getElementById('add-selected-jumpers');
        if (btnAddJumpers) btnAddJumpers.addEventListener('click', () => this.addSelectedJumpers());

        const btnFullWC = document.getElementById('show-full-standings');
        if (btnFullWC) btnFullWC.addEventListener('click', () => this.showFullStandings());

        const btnAllHills = document.getElementById('select-all-hills');
        if (btnAllHills) btnAllHills.addEventListener('click', () => {
            document.querySelectorAll('#hill-list input').forEach(i => i.checked = true);
        });

        const btnAllJumpers = document.getElementById('select-all-jumpers');
        if (btnAllJumpers) btnAllJumpers.addEventListener('click', () => {
            document.querySelectorAll('#jumper-list input').forEach(i => i.checked = true);
        });

        document.querySelectorAll('.close').forEach(btn => {
            btn.addEventListener('click', () => {
                const modal = btn.closest('.modal');
                if (modal) this.closeModal(modal.id);
            });
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.App = new Tournament();
});
