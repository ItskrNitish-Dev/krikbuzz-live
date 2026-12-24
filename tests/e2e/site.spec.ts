import {test,expect} from '@playwright/test'
test.use({launchOptions:{executablePath:process.env.CHROMIUM}})
test('simulated cricket on desktop and mobile',async({page})=>{
for(const width of [1440,768,390]){
await page.setViewportSize({width,height:950})
await page.goto('http://localhost:5173/')
await expect(page.locator('h1')).toBeVisible()
await page.screenshot({path:'test-results/home-'+width+'.png'})
await page.locator('.track .card').first().click()
await expect(page.locator('h2').last()).toHaveText('Ball by ball')
await page.screenshot({path:'test-results/match-'+width+'.png'})
for(const view of ['overview','scorecard','live','squads','stats','highlights','commentary','prediction']){
await page.locator('nav a').getByText(view,{exact:true}).click()
await expect(page.locator('section').first()).toBeVisible()
}
await page.getByLabel('Theme').click()
expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
}
})
