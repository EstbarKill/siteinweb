import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IndexLogin } from './index-login';

describe('IndexLogin', () => {
  let component: IndexLogin;
  let fixture: ComponentFixture<IndexLogin>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IndexLogin]
    })
    .compileComponents();

    fixture = TestBed.createComponent(IndexLogin);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
