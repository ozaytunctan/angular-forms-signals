import {Component, signal} from '@angular/core';
import {
  apply,
  applyWhenValue,
  disabled,
  Field,
  form,
  minLength, PathKind,
  required, schema, SchemaPath, SchemaPathTree,
  validate,
  ValidationError
} from '@angular/forms/signals';
import {JsonPipe} from '@angular/common';
import {ValidationErrors} from './shared/components/validation-errors';

@Component({
  selector: 'app-root',
  imports: [Field, JsonPipe, ValidationErrors],
  template: `
    <form (submit)="onSubmit($event)" class="w-[600px]">


      <div class="mt-10 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-6 p-4">
        <div class="sm:col-span-4">
          <label for="username" class="block text-sm/6 font-medium text-gray-900">Username</label>
          <div class="mt-2">
            <div
              class="flex items-center rounded-md bg-white pl-3 outline-1 -outline-offset-1 outline-gray-300
              focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-indigo-600">

              <input id="username"
                     [field]="userForm.username"
                     type="text"
                     class="block min-w-0 grow bg-white py-1.5 pr-3 pl-1 text-base text-gray-900 placeholder:text-gray-400 focus:outline-none sm:text-sm/6"/>
            </div>

            <validation-errors [fieldState]="userForm.username()"></validation-errors>
          </div>
        </div>

        <div class="sm:col-span-4">
          <label for="password" class="block text-sm/6 font-medium text-gray-900">Password</label>
          <div class="mt-2">
            <div
              class="flex items-center rounded-md bg-white pl-3 outline-1 -outline-offset-1 outline-gray-300
              focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-indigo-600">

              <input id="password"
                     [field]="userForm.password"
                     type="text"
                     class="block min-w-0 grow bg-white py-1.5 pr-3 pl-1 text-base text-gray-900 placeholder:text-gray-400 focus:outline-none sm:text-sm/6"/>
            </div>

            <validation-errors [fieldState]="userForm.password()"></validation-errors>
          </div>
        </div>

        <div class="sm:col-span-4">
          <label for="password" class="block text-sm/6 font-medium text-gray-900">Confirm Password</label>
          <div class="mt-2">
            <div
              class="flex items-center rounded-md bg-white pl-3 outline-1 -outline-offset-1 outline-gray-300
              focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-indigo-600">

              <input id="password"
                     [field]="userForm.confirmPassword"
                     type="text"
                     class="block min-w-0 grow bg-white py-1.5 pr-3 pl-1 text-base text-gray-900 placeholder:text-gray-400 focus:outline-none sm:text-sm/6"/>
            </div>

            <validation-errors [fieldState]="userForm.confirmPassword()"></validation-errors>
          </div>
        </div>

        <div class="sm:col-span-4">
          <label for="email" class="block text-sm/6 font-medium text-gray-900">Email</label>
          <div class="mt-2">
            <div
              class="flex items-center rounded-md bg-white pl-3 outline-1 -outline-offset-1 outline-gray-300
              focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-indigo-600">

              <input id="email"
                     [field]="userForm.email"
                     type="text"
                     class="block min-w-0 grow bg-white py-1.5 pr-3 pl-1 text-base text-gray-900 placeholder:text-gray-400 focus:outline-none sm:text-sm/6"/>
            </div>

            <validation-errors [fieldState]="userForm.email()"></validation-errors>
          </div>
        </div>


      </div>

      <div>
        <pre> {{ userModel()|json }}</pre>
      </div>

      <!--      -->
      <button type="submit" class="bg-gray-500 p-3 border-dotted rounded-sm w-[100px] ml-4 text-white">Kaydet</button>


    </form>
  `,
  styles: [],
})
export class App {

  userModel = signal<CreateUserCommand>({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    isConfirmed: true,
    emailRequired: false,
    phoneNumber: '',
  });

  userForm = form(this.userModel, (schemaPath) => {
    apply(schemaPath, UserSchema);
  });


  onSubmit(event: Event) {
    event.preventDefault();
    console.log(this.userModel())
  }

}


export const UserSchema = schema<CreateUserCommand>((schemaPath) => {
  required(schemaPath.username, {message: 'Kullanıcı adı giriniz.'});
  minLength(schemaPath.username, 3, {message: 'Kullanıcı adı en az 3 karakter olmalı.'});
  validate(schemaPath.username, ({value}) => {
    const valueUsername = value();
    if (valueUsername == '') {
      return {
        kind: "userNameBlank",
        message: 'Kullanıcı adı boş olamaz!.'
      }
    }
    return null;

  });
  validate(schemaPath.confirmPassword, ({value, valueOf}) => {
    let confirmPassWord = value();
    let password = valueOf(schemaPath.password);
    if (password != confirmPassWord) {
      return {
        kind: "confirmPassword",
        message: "Şifreler uyuşmuyor.!"
      }
    }
    return null;
  });
  disabled(schemaPath.confirmPassword, (ctx) => !ctx.valueOf(schemaPath.password));
  required(schemaPath.password, {message: 'Şifre giriniz.'});
  minLength(schemaPath.password, 6, {message: 'Şifre en az 6 karakter olmalı.'});
  applyWhenValue(schemaPath, (f) => f.emailRequired, EmailSchema);
  phoneNumber(schemaPath.phoneNumber)
})


export const EmailSchema = schema<CreateUserCommand>((path) => {
  required(path.email, {message: "Bu alan girilmesi zorunludur."})
})


function url(field: any, options?: { message?: string }) {
  validate(field, ({value}) => {
    try {
      let urlValue = <string>value();
      new URL(urlValue);
      return null
    } catch {
      return {
        kind: 'url',
        message: options?.message || 'Geçersiz bir url.'
      }
    }
  })
}

function phoneNumber(field: any, options?: { message?: string }) {
  validate(field, ({value}) => {
    const phoneRegex = /^\d{3}-\d{3}-\d{2}-\d{2}$/
    let phone = <string>value();
    if (!phoneRegex.test(phone)) {
      return {
        kind: 'phoneNumber',
        message: options?.message || 'Phone must be in format: 555-011-45-67'
      }
    }
    return null
  })
}
