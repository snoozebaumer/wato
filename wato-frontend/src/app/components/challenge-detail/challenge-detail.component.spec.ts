import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChallengeDetailComponent } from './challenge-detail.component';
import { ActivatedRoute, Router } from '@angular/router';
import { ChallengeService } from '../../services/challenge.service';
import { UserService } from '../../services/user.service';
import { of } from 'rxjs';
import { ChallengeStatus } from '../../models/challenge-status';
import { FormsModule } from '@angular/forms';
import { Challenge } from '../../models/challenge';
import { Pipe, PipeTransform } from "@angular/core";

@Pipe({
    name: 'translate',
    standalone: false
})
export class TranslatePipeMock implements PipeTransform {
    transform(value: string): string {
        switch (value) {
            case "GAME.CHALLENGE_TITLE":
                return "Challenge Title";
            case "GAME.CHALLENGER":
                return "Challenger";
            case "GAME.CHALLENGER_PLACEHOLDER":
                return "Challenger Placeholder";
            case "GAME.CHALLENGE_BUTTON":
                return "Challenge Button";
            case "GAME.RANGE":
                return "Range";
            case "GAME.RANGE_PLACEHOLDER":
                return "Range Placeholder";
            case "GAME.NUMBER":
                return "Number";
            case "GAME.CONTINUE_BUTTON":
                return "Continue";
            case "GAME.ODDS":
                return "Odds";
            case "GAME.CHALLENGEE":
                return "Challengee";
        }
        return "";
    }
}

describe('ChallengeDetailComponent', () => {
    beforeEach(() => {
        vi.useFakeTimers({ advanceTimeDelta: 1, shouldAdvanceTime: true });
    });
    afterEach(() => {
        vi.useRealTimers();
    });
    let component: ChallengeDetailComponent;
    let fixture: ComponentFixture<ChallengeDetailComponent>;
    let mockActivatedRoute;
    const mockRouter = {
        navigate: vi.fn()
    };
    const mockChallengeService = {
        getChallenge: vi.fn().mockName("ChallengeService.getChallenge"),
        setRange: vi.fn().mockName("ChallengeService.setRange"),
        setGuess: vi.fn().mockName("ChallengeService.setGuess")
    };
    const mockUserService: {
        get: () => void;
        user?: {
            id: string;
        };
    } = {
        get: vi.fn().mockName("UserService.get")
    };

    beforeEach(() => {
        mockActivatedRoute = {
            snapshot: {
                paramMap: {
                    get: vi.fn().mockName('get').mockReturnValue('123')
                }
            }
        };

        TestBed.configureTestingModule({
            declarations: [ChallengeDetailComponent, TranslatePipeMock],
            providers: [
                { provide: ActivatedRoute, useValue: mockActivatedRoute },
                { provide: Router, useValue: mockRouter },
                { provide: ChallengeService, useValue: mockChallengeService },
                { provide: UserService, useValue: mockUserService }
            ],
            imports: [FormsModule] // Add FormsModule for ngModel
        });

        fixture = TestBed.createComponent(ChallengeDetailComponent);
        component = fixture.componentInstance;
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should retrieve challenge details on ngOnInit', async () => {
        const mockChallenge = new Challenge("123", "holsch es bier?", "123", "Peter");
        mockChallengeService.getChallenge.mockReturnValue(of(mockChallenge));

        fixture.detectChanges();
        await vi.advanceTimersByTimeAsync(0);

        expect(component.challenge).toEqual(mockChallenge);
    });

    it('should navigate to /share/:id if user is not involved in the game and state is GUESS_TO_BE_SET', async () => {
        const mockChallenge = <Challenge>{
            id: '123',
            challenge: "hörsch uf Unit tests schriibe?",
            challengeStatus: ChallengeStatus.GUESS_TO_BE_SET,
            challengerId: '456',
            challengerName: "Heinz",
            challengeeId: '789'
        };
        mockUserService.user = { id: '999' };
        mockChallengeService.getChallenge.mockReturnValue(of(mockChallenge));

        component.ngOnInit();
        await vi.advanceTimersByTimeAsync(0);

        expect(mockRouter.navigate).toHaveBeenCalledWith(['/share', '123']);
    });

    it('should navigate to /share/:id if user is not challenger and state is NEW', async () => {
        const mockChallenge = <Challenge>{
            id: '123',
            challenge: "hörsch uf Unit tests schriibe?",
            challengeStatus: ChallengeStatus.NEW,
            challengerId: '456',
            challengerName: "Heinz",
        };
        mockUserService.user = { id: '456' };
        mockChallengeService.getChallenge.mockReturnValue(of(mockChallenge));

        component.ngOnInit();
        await vi.advanceTimersByTimeAsync(0);

        expect(mockRouter.navigate).toHaveBeenCalledWith(['/share', '123']);
    });

    it('should set challengee guess and navigate to /share/:id on setChallengeeGuess()', async () => {
        const mockChallenge = <Challenge>{
            id: '123',
            challenge: "hörsch uf Unit tests schriibe?",
            challengerId: '456',
            challengeStatus: ChallengeStatus.GUESS_TO_BE_SET,
            maxRange: 10,
            challengerName: 'test',
            challengeeName: 'Heiri',
            challengeeNumber: 7
        };

        mockChallengeService.getChallenge.mockReturnValue(of(mockChallenge));
        mockChallengeService.setGuess.mockReturnValue(of(mockChallenge));

        fixture.detectChanges();
        component.setChallengeeGuess();
        await vi.advanceTimersByTimeAsync(0);


        expect(mockChallengeService.setGuess).toHaveBeenCalledWith('123', 7, undefined);
        expect(component.formError).toBeUndefined();
        expect(mockRouter.navigate).toHaveBeenCalledWith(['/share', '123']);
    });


    it('should finish game when challenger guess is set', async () => {
        const mockChallenge = <Challenge>{
            id: '123',
            challenge: "hörsch uf Unit tests schriibe?",
            challengerId: '456',
            challengeStatus: ChallengeStatus.CHALLENGER_TO_MOVE,
            maxRange: 10,
            challengerName: 'test',
            challengeeName: 'Heiri',
            challengeeNumber: 7,
            challengerNumber: 7
        };

        mockChallengeService.getChallenge.mockReturnValue(of(mockChallenge));
        const returnChallenge = <Challenge>{ ...mockChallenge };
        returnChallenge.challengeStatus = ChallengeStatus.SUCCESS;
        mockChallengeService.setGuess.mockReturnValue(of(returnChallenge));

        fixture.detectChanges();
        component.setChallengerGuess();
        await vi.advanceTimersByTimeAsync(0);

        expect(mockChallengeService.setGuess).toHaveBeenCalledWith('123', undefined, 7);
        expect(component.formError).toBeUndefined();
        expect(component.challenge).toEqual(returnChallenge);
    });
});
