import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ListaRescates } from './lista-rescates';

describe('ListaRescates', () => {
  let component: ListaRescates;
  let fixture: ComponentFixture<ListaRescates>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListaRescates],
    }).compileComponents();

    fixture = TestBed.createComponent(ListaRescates);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
