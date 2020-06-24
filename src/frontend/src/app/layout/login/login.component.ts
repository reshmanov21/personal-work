import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { AuthService } from 'src/app/services/auth.service';
import { FormGroup, FormBuilder, Validators, FormControl } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent implements OnInit {
  private return: string;

  public error: string;
  public loginForm: FormGroup;

  public get username(): FormControl {
    return this.loginForm.get('username') as FormControl;
  }

  public get password(): FormControl {
    return this.loginForm.get('password') as FormControl;
  }

  constructor(
    private auth: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    fb: FormBuilder
  ) {
    this.loginForm = fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required],
    });
  }

  ngOnInit() {
    // tslint:disable-next-line: angular-rxjs-takeuntil-before-subscribe
    this.route.queryParams.subscribe((params) => (this.return = params.return || ''));
  }

  public login() {
    this.error = undefined;

    // tslint:disable-next-line: angular-rxjs-takeuntil-before-subscribe
    this.auth
      .login(this.loginForm.value.username, this.loginForm.value.password)
      .then(() => {
        this.router.navigateByUrl(this.return);
      })
      .catch((err) => {
        this.error = err.message;
      });
  }
}
