import { Component, OnInit } from '@angular/core';
import { faTimes } from '@fortawesome/free-solid-svg-icons';

@Component({
  selector: 'app-cheat-sheet',
  template: `
    <div
      class="z-10 fixed top-0 left-0 w-screen h-screen bg-gray-400 opacity-50 cursor-pointer"
      [class.hidden]="hidden"
      (click)="hidden = true"
    ></div>
    <div
      class="z-20 fixed flex flex-col left-0 right-0 bottom-0 mx-auto max-w-3xl p-4 shadow-lg bg-white rounded-t-lg"
      style="max-height: 90vh;"
      [class.hidden]="hidden"
    >
      <h1
        class="mb-4 flex items-center justify-between text-2xl text-blue-500 uppercase tracking-wide"
      >
        Cheat sheet
        <fa-icon
          class="py-2 pl-4 pr-2 text-xl font-normal text-gray-400 hover:text-gray-600 cursor-pointer"
          [icon]="faTimes"
          [fixedWidth]="true"
          (click)="hidden = true"
        ></fa-icon>
      </h1>

      <div class="space-y-4 overflow-y-auto">
        <h2>Worded Matches</h2>
        <h3>
          <code>CONTAINS[<span class="text-indigo-500">"some phrase"</span>, pass_percent]</code>
        </h3>
        <p>
          Looks for all the words in
          <span class="text-indigo-500">"some phrase"</span> in the order specified. The optional
          <code>pass_percent</code> is the percentage of those words that must be present.
        </p>

        <h3>
          <code
            >ADJ["<span class="noun">noun</span>"]="<span class="adjective">adjective</span>"</code
          >
        </h3>
        <p>
          Looks for an <span class="adjective">adjective</span> used to describe a thing (<span
            class="noun"
            >noun</span
          >). E.g.: The <span class="noun" title="noun">service</span> was
          <span class="adjective" title="adjective">awesome</span>.
        </p>

        <h3>
          <code
            >ADJ["{{ '{' }}<span class="noun">noun1</span>|<span class="noun">noun2</span
            >{{ '}' }}"]="{{ '{' }}<span class="adjective">adjective1</span>|<span class="adjective"
              >adjective2</span
            >{{ '}' }}"</code
          >
        </h3>
        <p>
          Looks for any of the supplied <span class="adjective">adjectives</span> used to describe
          any of the supplied <span class="noun">nouns</span>.
        </p>

        <h3><code>AND</code></h3>
        <p>
          Can be used to join two operators, requiring that <strong>both</strong> the operator to
          the left of the <code>AND</code> and the operator to the right of the <code>AND</code> be
          true.
        </p>

        <h3><code>OR</code></h3>
        <p>
          Can be used to join two operators, requiring that either the operator to the left of the
          <code>OR</code> or the operator to the right of the <code>OR</code> be true.
        </p>

        <h3><code>NOT</code></h3>
        <p>Requires that the operator to the right is false.</p>

        <h2>SEMPAL Maches</h2>
        <h3>
          <code
            >M["(<strong>attribute</strong> <span class="mx-1 font-normal">and</span>
            <strong>value</strong>)"]</code
          >
        </h3>

        <h4><code>attribute</code></h4>
        <ul class="space-y-2 list-inside list-disc">
          <li><code>!</code> Word</li>
          <li><code>@</code> Lemma</li>
          <li><code>#</code> Part of speech</li>
          <li><code>~</code> Named Entity</li>
          <li><code>=</code> Sentiment</li>
        </ul>

        <h4><code>value</code></h4>
        <p>The value of the attribute.</p>

        <h4>Multipliers</h4>
        <ul class="space-y-2 list-inside list-disc">
          <li><code>01</code> Optional term – either one or none</li>
          <li><code>0m</code> zero or more occurances</li>
          <li><code>1m</code> 1 or more terms</li>
          <li><code>n-m</code> between n and m repeated terms</li>
        </ul>
      </div>
    </div>
  `,
  styles: [],
})
export class CheatSheetComponent {
  faTimes = faTimes;

  public hidden = true;

  public open(): void {
    this.hidden = false;
  }
}
