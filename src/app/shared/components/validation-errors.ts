import {Component, computed, input, signal} from '@angular/core';
import {FieldState, ValidationError} from '@angular/forms/signals';

@Component({
  selector: 'validation-errors',
  template: `
    @let errs = errors();
    @if (invalid() && errs.length > 0) {
      <div class="text-red-500 grid-cols-1">
        @for (error of errs; track error) {
          <span class="error-message block">
          {{ error.message }}
        </span>
        }
      </div>
    }
  `,
})
export class ValidationErrors {
  fieldState = input<FieldState<any>>();
  invalid = computed(() => this.fieldState()?.touched() && this.fieldState()?.invalid);
  errors = computed(() => this.fieldState()?.errors() ?? []);
}
