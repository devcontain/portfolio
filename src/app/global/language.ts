import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject } from 'rxjs';

@Injectable({
    providedIn: 'root',
})

export class Language {

    private readonly STORAGE_KEY = 'langToggle';
    private readonly isBrowser: boolean;

    private _toggleValue = new BehaviorSubject<string>('false');
    toggleValue$ = this._toggleValue.asObservable();

    constructor(@Inject(PLATFORM_ID) platformId: Object) {
        this.isBrowser = isPlatformBrowser(platformId);
        const saved = this.safeGet(this.STORAGE_KEY);
        if (saved === 'true' || saved === 'false') {
            this._toggleValue.next(saved);
        }
    }

    get toggleValue(): string {
        return this._toggleValue.getValue();
    }
    set toggleValue(val: string) {
        const normalized = val === 'true' ? 'true' : 'false';
        this._toggleValue.next(normalized);
        this.safeSet(this.STORAGE_KEY, normalized);
    }

    /**
     * Safely retrieves a value from localStorage in the browser.
     * @param {string} key - The storage key to retrieve. 
     * @returns {string | null} The stored value or null if unavailable.
     */
    private safeGet(key: string): string | null {
        if (!this.isBrowser) return null;
        try { return localStorage.getItem(key); } catch { return null; }
    }

    /**
     * Safely stores a value in localStorage in the browser.
     * @param {string} key - The storage key. 
     * @param {string} value - The value to store. 
     * @returns {void}
     */
    private safeSet(key: string, value: string): void {
        if (!this.isBrowser) return;
        try { localStorage.setItem(key, value); } catch { }
    }


    public english = {
        navleft: 'About Me',
        navmid: 'Skills',
        navright: 'Projects',
        navworkflow: 'Workflow',

        buttonleft: 'View My Work',
        buttonright: 'Contact Me',
        bannertxta: 'Frontend Developer',
        bannertxtb: 'Based in Hannover',
        bannertxtc: 'Open to new Opportunities',
        bannertxtd: 'Available for new Projects',

        abouta: 'Who I Am',
        aboutb: 'About Me',
        aboutc: 'My name is Sebastian. As a qualified mechatronics technician, I bring years of technical experience to software development, combining my background with a strong interest in complex technical systems.',
        aboutd: 'I live in Hannover. I value independent and structured work, whether on-site or remotely.',
        aboute: 'Understanding technical systems, questioning existing solutions and continuously expanding my knowledge are what motivate me.',
        aboutf: 'To me, programming means understanding problems rather than simply solving them. My interests range from user interfaces and data processing to technical infrastructure. I value reliable, well-structured and maintainable solutions.',

        skillsa: 'Technologies',
        skillsb: 'Skill Set',
        skillsc: 'My technical focus is development with Angular and TypeScript. Beyond frontend development, I independently explore server infrastructure, containerization, automated deployments and application security. I learn new technologies by applying them to my own projects.',
        skillsd: 'Looking for',
        skillse: 'a specific skill?',
        skillsf: 'New technologies are not an obstacle to me, but an opportunity to expand my knowledge and put it into practice.',
        skillsbutton: "Let's Talk",

        projectsa: 'Featured Projects',
        projectsb: 'My projects reflect my growth as a developer, with each project bringing new challenges and opportunities to learn.',

        headercart: 'What Is This Project About?',
        testbtncard: 'Live Demo',
        nextbtncard: 'Next Project',

        headerrevaluation: 'What My Colleagues Say About Me',

        footerunderlogoa: 'Frontend Developer',
        footerunderlogob: 'Hannover, Germany',
        footerdat: 'Privacy Policy',
        footerimp: 'Legal Notice'
    };

    public german = {
        navleft: 'Über mich',
        navmid: 'Skills',
        navright: 'Projekte',
        navworkflow: 'Arbeitsablauf',

        buttonleft: 'Arbeiten',
        buttonright: 'Kontakt',
        bannertxta: 'Frontend-Entwickler',
        bannertxtb: 'Standort Hannover',
        bannertxtc: 'Offen für neue Herausforderungen',
        bannertxtd: 'Verfügbar für neue Projekte',

        abouta: 'Wer ich bin',
        aboutb: 'Über mich',
        aboutc: 'Mein Name ist Sebastian. Als gelernter Mechatroniker bringe ich langjährige technische Berufserfahrung mit. Heute verbinde ich dieses Wissen mit der Softwareentwicklung und meiner Begeisterung für komplexe technische Systeme.',
        aboutd: 'Ich lebe in Hannover. Eigenständiges und strukturiertes Arbeiten ist für mich sowohl vor Ort als auch im Homeoffice selbstverständlich.',
        aboute: 'Mich motiviert es, technische Zusammenhänge zu verstehen, bestehende Lösungen zu hinterfragen und mein Wissen kontinuierlich zu erweitern.',
        aboutf: 'Programmieren bedeutet für mich, Probleme nicht nur zu lösen, sondern ihre Ursachen zu verstehen. Mein Interesse reicht von der Benutzeroberfläche über die Datenverarbeitung bis zur technischen Infrastruktur. Dabei lege ich Wert auf nachvollziehbare, zuverlässige und durchdachte Lösungen.',

        skillsa: 'Technologien',
        skillsb: 'Skills',
        skillsc: 'Mein technischer Schwerpunkt liegt auf der Entwicklung mit Angular und TypeScript. Darüber hinaus beschäftige ich mich eigenständig mit Serverinfrastruktur, Containerisierung, automatisierten Deployments und Anwendungssicherheit. Neue Technologien erschließe ich mir durch die praktische Umsetzung eigener Projekte.',
        skillsd: 'Sie benötigen',
        skillse: 'eine bestimmte Fähigkeit?',
        skillsf: 'Neue Technologien sind für mich kein Hindernis, sondern eine Gelegenheit, bestehendes Wissen zu erweitern und praktisch anzuwenden.',
        skillsbutton: 'Kontakt',

        projectsa: 'Projekte',
        projectsb: 'Meine Projekte spiegeln meine Entwicklung als Programmierer wider. Jedes Projekt bringt neue Herausforderungen und Möglichkeiten, dazuzulernen.',

        headercart: 'Worum geht es bei diesem Projekt?',
        testbtncard: 'Testen',
        nextbtncard: 'Nächstes Projekt',

        headerrevaluation: 'Was meine Kollegen über mich sagen',

        footerunderlogoa: 'Frontend-Entwickler',
        footerunderlogob: 'Hannover, Deutschland',
        footerdat: 'Datenschutz',
        footerimp: 'Impressum'
    };

    public retxtenglish = [
        { text: "Sebastian stays calm under pressure and always finds solutions.", name: "Burkhard, Mechatronics Technician" },
        { text: "He gladly shares his knowledge and helps new colleagues settle in.", name: "Tobias, Administrative Assistant" },
        { text: "He focuses on solutions and contributes ideas that move us forward.", name: "Nicol, Team Lead" }
    ];

    public retxtgerman = [
        { text: "Sebastian bleibt auch unter Stress ruhig und findet immer Lösungen.", name: "Burkhard, Mechatroniker" },
        { text: "Er teilt sein Wissen gern und hilft neuen Kollegen beim Einstieg.", name: "Tobias, Sachbearbeiter" },
        { text: "Er denkt lösungsorientiert und bringt Ideen, die uns weiterbringen.", name: "Nicol, Teamleiterin" }
    ];

    public contacttxtenglish = {
        headeroverbox: 'Contact',
        headbefore: 'Building',
        headafter: 'together',
        underhead: 'Technical experience meets software development.',
        descriptbefore: 'My goal is to bring my technical background into software development, take responsibility and build sustainable solutions as part of a team. I value knowledge sharing, clear communication and continuous learning.',
        question: 'Looking for technical talent?',
        reply: 'Let’s talk!',

        name: 'What’s your name?',
        mynameis: 'Your name goes here',
        missingname: 'Oops! It seems your name is missing.',
        email: 'What’s your email address?',
        mymailis: 'yourmail@email.com',
        missingmail: 'Oops! Your email address is required.',
        message: 'How can I help you?',
        mymassageis: 'Hello Sebastian, I am interested in ...',
        missingmassage: 'Please enter your message.',

        policytxtbefore: 'I’ve read the',
        policyicealink: 'privacy policy',
        policyafter: 'and agree to the processing of my data as described.',
        missingpolicy: 'Please accept the privacy policy.',

        sendError: 'Your message could not be sent. Please try again.',

        button: 'Send'
    };

    public contacttxtgerman = {
        headeroverbox: 'Kontakt',
        headbefore: 'Gemeinsam',
        headafter: 'weiterentwickeln',
        underhead: 'Technisches Verständnis trifft Softwareentwicklung.',
        descriptbefore: 'Mein Ziel ist es, meine technische Berufserfahrung langfristig in die Softwareentwicklung einzubringen, Verantwortung zu übernehmen und gemeinsam mit einem Team nachhaltige Lösungen zu entwickeln. Dabei sind mir fachlicher Austausch, klare Kommunikation und kontinuierliches Lernen besonders wichtig.',
        question: 'Sie suchen technische Verstärkung?',
        reply: 'Lassen Sie uns sprechen!',

        name: 'Wie ist Ihr Name?',
        mynameis: 'Ihr Name kommt hier hin',
        missingname: 'Ups! Ihr Name scheint zu fehlen.',
        email: 'Wie lautet Ihre E-Mail-Adresse?',
        mymailis: 'ihremail@email.de',
        missingmail: 'Hoppla! Ihre E-Mail-Adresse fehlt.',
        message: 'Wie kann ich Ihnen helfen?',
        mymassageis: 'Hallo Sebastian, ich interessiere mich für ...',
        missingmassage: 'Bitte geben Sie eine Nachricht ein.',

        policytxtbefore: 'Ich habe die',
        policyicealink: 'Datenschutzerklärung',
        policyafter: 'gelesen und stimme der Verarbeitung meiner Daten wie beschrieben zu.',
        missingpolicy: 'Bitte akzeptieren Sie die Datenschutzerklärung.',

        sendError: 'Die Nachricht konnte nicht gesendet werden. Bitte versuche es erneut.',

        button: 'Gesendet'
    };

    public workflowtxtenglish = {
        header: 'Development Activity',
        description: 'Continuous learning, measurable development time and transparent project progress.',
        currentProject: 'CURRENTLY WORKING ON',
        developmentActivity: 'DEVELOPMENT ACTIVITY',
        calendarYear: 'Calendar year',

        latestSession: 'Latest session',
        currentSession: 'Current session',

        sessionActive: 'Session active',
        sessionPaused: 'Session paused',
        sessionInactive: 'Inactive',

        developmentTime: 'Development time',
        sessions: 'Sessions',
        commits: 'Commits',

        less: 'Less',
        more: 'More',

        developmentHistory: 'DEVELOPMENT HISTORY',
        hours: 'Hours',
        noActivity: 'No development activity recorded yet.',

        latestProject: 'LATEST PROJECT',
    };

    public workflowtxtgerman = {
        header: 'Arbeitsablauf',
        description: 'Kontinuierliche Weiterentwicklung, messbarer Zeitaufwand und transparenter Projektfortschritt.',
        currentProject: 'AKTUELLES PROJEKT',
        developmentActivity: 'ENTWICKLUNGSAKTIVITÄT',
        calendarYear: 'Kalenderjahr',

        latestSession: 'Letzte Sitzung',
        currentSession: 'Aktuelle Sitzung',

        sessionActive: 'Sitzung aktiv',
        sessionPaused: 'Sitzung pausiert',
        sessionInactive: 'Inaktiv',

        developmentTime: 'Entwicklungszeit',
        sessions: 'Sitzungen',
        commits: 'Commits',

        less: 'Weniger',
        more: 'Mehr',

        developmentHistory: 'ENTWICKLUNGSVERLAUF',
        hours: 'Stunden',
        noActivity: 'Noch keine Entwicklungsaktivität erfasst.',

        latestProject: 'LETZTES PROJEKT'
    };

    get currentHeader(): any {
        return this.toggleValue === 'false' ? this.english : this.german;
    }

    get reevaluation(): any {
        return this.toggleValue === 'false' ? this.retxtenglish : this.retxtgerman;
    }

    get contact(): any {
        return this.toggleValue === 'false' ? this.contacttxtenglish : this.contacttxtgerman;
    }

    get workflow(): any {
        return this.toggleValue === 'false' ? this.workflowtxtenglish : this.workflowtxtgerman;
    }
}